-- Sistem kawan: permintaan, senarai, siapa online, dan jemputan ke bilik lumba.
create table if not exists public.kawan (
  dari text not null references public.pemain(id) on delete cascade,
  ke text not null references public.pemain(id) on delete cascade,
  terima boolean not null default false, masa timestamptz not null default now(),
  primary key (dari, ke), check (dari <> ke)
);
create unique index if not exists kawan_pasangan on public.kawan (least(dari, ke), greatest(dari, ke));
create index if not exists kawan_ke on public.kawan (ke);
create table if not exists public.pemain_hadir (
  id text primary key references public.pemain(id) on delete cascade,
  nampak timestamptz not null default now(), bilik text not null default '', jenis text not null default '', orang int not null default 0
);
create table if not exists public.jemputan (
  ke text not null references public.pemain(id) on delete cascade, dari text not null references public.pemain(id) on delete cascade,
  bilik text not null, jenis text not null, masa timestamptz not null default now(), primary key (ke, dari)
);
create index if not exists jemputan_dari on public.jemputan (dari);
alter table public.kawan enable row level security;
alter table public.pemain_hadir enable row level security;
alter table public.jemputan enable row level security;
revoke all on public.kawan, public.pemain_hadir, public.jemputan from public, anon, authenticated;

create or replace function public.bk_kawan(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me public.pemain; t public.pemain; k public.kawan; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
  buat text := q->>'buat'; siapa text := regexp_replace(btrim(coalesce(q->>'siapa','')), '\s+', ' ', 'g'); n int;
  bk text := case when q->>'bilik' ~ '^[A-Z0-9]{5}$' then q->>'bilik' else '' end; jn text := case when q->>'jenis' in ('4x4','drift','lereng','puncak','selekoh','gabung','super') then q->>'jenis' else 'drag' end;
begin
  select x.* into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token);
  if me.id is null or me.sekat then return '{"ok":false,"ralat":"sesi"}'; end if;

  if buat in ('tambah','jemput') then
    insert into public.pemain_cubaan as c values (buat || ':' || me.id, 1, now() + interval '10 minutes')
      on conflict (kunci) do update set bil = case when c.tamat < now() then 1 else c.bil + 1 end, tamat = case when c.tamat < now() then excluded.tamat else c.tamat end returning bil into n;
    if n > 40 then return '{"ok":false,"ralat":"banyak"}'; end if;
  end if;
  if buat in ('tambah','terima','buang','jemput','tutup') then
    select x.* into t from public.pemain x where (x.id = upper(siapa) or (buat = 'tambah' and lower(x.username) = lower(siapa))) order by (lower(x.username) = lower(siapa)) desc limit 1;
    if t.id is null or (t.sekat and buat in ('tambah','jemput')) then return '{"ok":false,"ralat":"tiada"}'; end if;
    if t.id = me.id then return '{"ok":false,"ralat":"sendiri"}'; end if;
    select * into k from public.kawan x where (x.dari = me.id and x.ke = t.id) or (x.dari = t.id and x.ke = me.id) for update;
  end if;

  if buat = 'tambah' then
    if k.dari = me.id or k.terima then return jsonb_build_object('ok', false, 'ralat', case when k.terima then 'dah' else 'tunggu' end); end if;
    if k.dari = t.id then update public.kawan x set terima = true, masa = now() where x.dari = t.id and x.ke = me.id;
    else
      if (select count(*) from public.kawan x where x.dari = me.id or x.ke = me.id and x.terima) >= 100 then return '{"ok":false,"ralat":"penuh"}'; end if;
      if (select count(*) from public.kawan x where x.ke = t.id and not x.terima) >= 50 then return '{"ok":false,"ralat":"penuh"}'; end if;
      insert into public.kawan (dari, ke) values (me.id, t.id) on conflict do nothing;
    end if;
  elsif buat = 'terima' then
    if k.dari is distinct from t.id then return '{"ok":false,"ralat":"tiada"}'; end if;
    update public.kawan x set terima = true, masa = now() where x.dari = t.id and x.ke = me.id;
  elsif buat = 'buang' then
    delete from public.kawan x where (x.dari = me.id and x.ke = t.id) or (x.dari = t.id and x.ke = me.id);
    delete from public.jemputan x where (x.dari = me.id and x.ke = t.id) or (x.dari = t.id and x.ke = me.id);
  elsif buat = 'jemput' then
    if not coalesce(k.terima, false) then return '{"ok":false,"ralat":"tiada"}'; end if;
    if bk = '' then return '{"ok":false,"ralat":"bilik"}'; end if;
    insert into public.jemputan as j values (t.id, me.id, bk, jn, now()) on conflict (ke, dari) do update set bilik = excluded.bilik, jenis = excluded.jenis, masa = now();
  elsif buat = 'tutup' then
    delete from public.jemputan x where x.ke = me.id and x.dari = t.id;
  elsif buat is distinct from 'tengok' then return '{"ok":false,"ralat":"permintaan"}';
  end if;

  insert into public.pemain_hadir as p values (me.id, now(), bk, case when bk = '' then '' else jn end, public.bk_had(q->'orang', 0, 4)::int)
    on conflict (id) do update set nampak = now(), bilik = excluded.bilik, jenis = excluded.jenis, orang = excluded.orang;
  if random() < .02 then delete from public.jemputan where masa < now() - interval '1 hour'; end if;

  return jsonb_build_object('ok', true,
    'kawan', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nama', p.username, 'kereta', p.kereta_utama, 'drag', p.drag_terbaik, 'akhir', greatest(p.akhir_main, d.nampak), 'on', d.on,
        'bilik', case when d.on then d.bilik else '' end, 'jenis', d.jenis, 'orang', d.orang) order by d.on desc, lower(p.username))
      from public.kawan x join public.pemain p on p.id = case when x.dari = me.id then x.ke else x.dari end
      left join lateral (select max(y.nampak) as nampak, coalesce(bool_or(y.nampak > now() - interval '70 seconds'), false) as on, coalesce(max(y.bilik), '') as bilik, coalesce(max(y.jenis), '') as jenis, coalesce(max(y.orang), 0) as orang from public.pemain_hadir y where y.id = p.id) d on true
      where (x.dari = me.id or x.ke = me.id) and x.terima and not p.sekat), '[]'::jsonb),
    'minta', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nama', p.username) order by x.masa desc) from public.kawan x join public.pemain p on p.id = x.dari where x.ke = me.id and not x.terima and not p.sekat), '[]'::jsonb),
    'hantar', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nama', p.username) order by x.masa desc) from public.kawan x join public.pemain p on p.id = x.ke where x.dari = me.id and not x.terima), '[]'::jsonb),
    'jemput', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'nama', p.username, 'bilik', x.bilik, 'jenis', x.jenis, 'masa', x.masa) order by x.masa desc) from public.jemputan x join public.pemain p on p.id = x.dari where x.ke = me.id and x.masa > now() - interval '3 minutes' and not p.sekat), '[]'::jsonb));
end $$;
revoke all on function public.bk_kawan(jsonb) from public, anon, authenticated;
grant execute on function public.bk_kawan(jsonb) to anon;
