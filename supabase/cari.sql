-- Cari lawan global: satu baris bagi setiap tuan bilik yang sedang menunggu. Baris yang tidak dikemas kini 12 saat dianggap tutup.
create table if not exists public.cari (
  id text primary key references public.pemain(id) on delete cascade,
  kod text not null, mod text not null, bebas boolean not null default false, bil int not null default 1, maks int not null default 4,
  buka timestamptz not null default now(), masa timestamptz not null default now()
);
create index if not exists cari_masa on public.cari (masa);
alter table public.cari enable row level security;
revoke all on public.cari from public, anon, authenticated;

create or replace function public.bk_cari(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me public.pemain; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex'); buat text := q->>'buat';
  kd text := case when q->>'kod' ~ '^[A-Z0-9]{5}$' then q->>'kod' else '' end;
  md text := case when q->>'mod' in ('drag','4x4','drift','lereng','puncak','selekoh','gabung','super') then q->>'mod' else '' end;
  bilik text := case when q->>'bilik' in ('drag','4x4','drift','lereng','puncak','selekoh','gabung','super') then q->>'bilik' else 'drag' end;
  n int := case when q->>'bil' ~ '^[1-4]$' then (q->>'bil')::int else 1 end;
  langkau text[] := '{}'; aku public.cari; r record; online int;
begin
  select x.* into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and not x.sekat;
  if me.id is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  if buat = 'tutup' then delete from public.cari c where c.id = me.id; return '{"ok":true}'; end if;
  select count(*) into online from public.pemain_hadir a where a.nampak > now() - interval '70 seconds' and a.id <> me.id;
  if buat = 'tengok' then
    select c.kod, c.mod, p.username nama into r from public.cari c join public.pemain p on p.id = c.id
      where c.id <> me.id and c.masa > now() - interval '12 seconds' and c.bil < c.maks and not p.sekat and (c.mod <> 'super' or q->>'super' = 'true') order by c.buka limit 1;
    return jsonb_build_object('ok', true, 'online', online, 'kod', r.kod, 'mod', r.mod, 'nama', r.nama, 'jebat', public.jebat_baru(me.id));
  end if;
  if buat is distinct from 'cari' then return '{"ok":false,"ralat":"permintaan"}'; end if;
  if jsonb_typeof(q->'langkau') = 'array' then
    select coalesce(array_agg(v), '{}') into langkau from (select v from jsonb_array_elements_text(q->'langkau') v limit 12) z;
  end if;
  if kd = '' then delete from public.cari c where c.id = me.id;
  else
    insert into public.cari as c (id, kod, mod, bebas, bil) values (me.id, kd, bilik, md = '', n)
      on conflict (id) do update set buka = case when c.kod = excluded.kod then c.buka else now() end, kod = excluded.kod, mod = excluded.mod, bebas = excluded.bebas, bil = excluded.bil, masa = now()
      returning * into aku;
  end if;
  if n = 1 then
    -- turutan tetap (pilihan khusus dahulu, kemudian paling lama) supaya dua orang tidak saling bertukar bilik
    select c.kod, c.mod, p.username nama into r from public.cari c join public.pemain p on p.id = c.id
      where c.id <> me.id and c.masa > now() - interval '12 seconds' and c.bil < c.maks and not p.sekat and not (c.kod = any (langkau))
        and (md = '' and c.mod <> 'super' or c.mod = md) and (kd = '' or c.bil > 1 or (c.bebas, c.buka, c.kod) < (aku.bebas, aku.buka, aku.kod))
      order by c.bil desc, c.bebas, c.buka limit 1;
    if r.kod is not null then
      delete from public.cari c where c.id = me.id;
      return jsonb_build_object('ok', true, 'online', online, 'kod', r.kod, 'mod', r.mod, 'nama', r.nama);
    end if;
  end if;
  return jsonb_build_object('ok', true, 'online', online);
end $$;
revoke all on function public.bk_cari(jsonb) from public;
grant execute on function public.bk_cari(jsonb) to anon;
