-- Car Meet: terbuka sendiri bila 30 pemain mendaftar. Hantar kereta, undi, 3 teratas naik podium.
create table if not exists public.meet (no int primary key, mula timestamptz not null default now(), tamat timestamptz not null);
alter table public.meet add column if not exists juara int not null default 5000 check (juara between 0 and 1000000);
create table if not exists public.meet_kereta (
  no int not null references public.meet(no) on delete cascade, id text not null references public.pemain(id) on delete cascade,
  jenis text not null, rupa jsonb not null, masa timestamptz not null default now(), ambil boolean not null default false, primary key (no, id)
);
create table if not exists public.meet_undi (
  no int not null, dari text not null references public.pemain(id) on delete cascade, untuk text not null, masa timestamptz not null default now(),
  primary key (no, dari, untuk), foreign key (no, untuk) references public.meet_kereta(no, id) on delete cascade
);
create index if not exists meet_undi_untuk on public.meet_undi (no, untuk);
create index if not exists meet_undi_dari on public.meet_undi (dari);
create index if not exists meet_kereta_id on public.meet_kereta (id);
alter table public.meet enable row level security; alter table public.meet_kereta enable row level security; alter table public.meet_undi enable row level security;
revoke all on public.meet, public.meet_kereta, public.meet_undi from public, anon, authenticated;

create or replace function public.bk_meet(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  perlu constant int := 30; hari constant interval := interval '7 days'; had constant int := 3;
  me public.pemain; m public.meet; k public.meet_kereta; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
  buat text := coalesce(q->>'buat', ''); n int; jum int; buka boolean; tempat int; hadiah int := 0;
begin
  select x.* into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token);
  if me.id is null or me.sekat then return '{"ok":false,"ralat":"sesi"}'; end if;
  select count(*) into jum from public.pemain where not sekat;
  select * into m from public.meet order by no desc limit 1;
  if m.no is null and jum >= perlu then
    insert into public.meet values (1, now(), now() + hari) on conflict do nothing;
    select * into m from public.meet order by no desc limit 1;
  end if;
  buka := m.no is not null and now() < m.tamat;

  if buat in ('masuk','undi') and not buka then return '{"ok":false,"ralat":"tutup"}'; end if;
  if buat = 'masuk' then
    if coalesce(q->>'jenis','') !~ '^[a-z0-9]{2,16}$' or jsonb_typeof(q->'rupa') is distinct from 'array' or length((q->'rupa')::text) > 200
      or exists (select 1 from jsonb_array_elements(q->'rupa') e where e::text !~ '^[0-9]{1,2}$') then return '{"ok":false,"ralat":"permintaan"}'; end if;
    -- tukar kereta: undi lama dibuang, supaya undi sentiasa untuk kereta yang dilihat
    delete from public.meet_kereta x where x.no = m.no and x.id = me.id and (x.jenis, x.rupa) is distinct from (q->>'jenis', q->'rupa');
    insert into public.meet_kereta (no, id, jenis, rupa) values (m.no, me.id, q->>'jenis', q->'rupa') on conflict do nothing;
  elsif buat = 'undi' then
    if me.minit < 3 then return '{"ok":false,"ralat":"baru"}'; end if;
    if q->>'siapa' = me.id then return '{"ok":false,"ralat":"sendiri"}'; end if;
    perform 1 from public.pemain x where x.id = me.id for update; -- satu undian pada satu masa bagi setiap pemain
    if not exists (select 1 from public.meet_kereta x where x.no = m.no and x.id = q->>'siapa') then return '{"ok":false,"ralat":"tiada"}'; end if;
    delete from public.meet_undi x where x.no = m.no and x.dari = me.id and x.untuk = q->>'siapa'; get diagnostics n = row_count;
    if n = 0 then
      if (select count(*) from public.meet_undi x where x.no = m.no and x.dari = me.id) >= had then return '{"ok":false,"ralat":"habis"}'; end if;
      insert into public.meet_undi (no, dari, untuk) values (m.no, me.id, q->>'siapa');
    end if;
  elsif buat = 'ambil' then
    if m.no is null or buka then return '{"ok":false,"ralat":"tutup"}'; end if;
    select * into k from public.meet_kereta x where x.no = m.no and x.id = me.id for update;
    if k.id is null or k.ambil then return '{"ok":false,"ralat":"tiada"}'; end if;
    select r.t into tempat from (select x.id, row_number() over (order by (select count(*) from public.meet_undi u where u.no = x.no and u.untuk = x.id) desc, x.masa, x.id) t
      from public.meet_kereta x join public.pemain p on p.id = x.id where x.no = m.no and not p.sekat) r where r.id = me.id;
    hadiah := case tempat when 1 then m.juara when 2 then 3000 when 3 then 1500 else 200 end;
    update public.meet_kereta x set ambil = true where x.no = m.no and x.id = me.id;
  elsif buat <> 'tengok' then return '{"ok":false,"ralat":"permintaan"}';
  end if;

  return jsonb_build_object('ok', true, 'jumlah', jum, 'perlu', perlu, 'hadiah', hadiah, 'tempat', tempat,
    'meet', case when m.no is null then null else jsonb_build_object('no', m.no, 'tamat', m.tamat, 'buka', buka, 'had', had, 'juara', m.juara) end,
    'ambil', coalesce((select x.ambil from public.meet_kereta x where x.no = m.no and x.id = me.id), false),
    'undi', coalesce((select jsonb_agg(x.untuk) from public.meet_undi x where x.no = m.no and x.dari = me.id), '[]'::jsonb),
    'kereta', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'nama', z.username, 'jenis', z.jenis, 'rupa', z.rupa, 'hati', z.hati) order by z.hati desc, z.masa, z.id)
      from (select x.id, p.username, x.jenis, x.rupa, x.masa, (select count(*) from public.meet_undi u where u.no = x.no and u.untuk = x.id) hati
        from public.meet_kereta x join public.pemain p on p.id = x.id where x.no = m.no and not p.sekat order by hati desc, x.masa limit 200) z), '[]'::jsonb));
end $$;
revoke all on function public.bk_meet(jsonb) from public, anon, authenticated;
grant execute on function public.bk_meet(jsonb) to anon;
