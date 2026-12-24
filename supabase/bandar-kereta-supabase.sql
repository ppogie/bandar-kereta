-- Bandar Kereta: akaun pemain, progress dan rekod dalam Supabase.
-- Selamat dijalankan semula. Semua jadual dikunci; game hanya boleh guna fungsi public.bk.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.pemain (
  id text primary key,
  username text not null,
  daftar timestamptz not null default now(),
  akhir_main timestamptz not null default now(),
  bil_main int not null default 1,
  minit numeric not null default 0,
  duit numeric not null default 0,
  tahap_kedai int not null default 1,
  bil_kereta int not null default 1,
  kereta_utama text not null default '',
  drag_terbaik numeric,
  lawan_dikalahkan int not null default 0,
  bintang_drift int not null default 0,
  gunung_terbaik numeric,
  pelanggan int not null default 0,
  peranti text not null default 'Lain',
  sekat boolean not null default false
);
create unique index if not exists pemain_username on public.pemain (lower(username));
create table if not exists public.pemain_rahsia (
  id text primary key references public.pemain(id) on delete cascade,
  pin text not null, token text[] not null default '{}', versi int not null default 0, progress text not null default ''
);
create table if not exists public.pemain_log (
  no bigint generated always as identity primary key,
  masa timestamptz not null default now(), id text, username text, tindakan text, peranti text
);
create index if not exists pemain_log_masa on public.pemain_log (masa);
create table if not exists public.pemain_cubaan (kunci text primary key, bil int not null, tamat timestamptz not null);

alter table public.pemain enable row level security;
alter table public.pemain_rahsia enable row level security;
alter table public.pemain_log enable row level security;
alter table public.pemain_cubaan enable row level security;
revoke all on public.pemain, public.pemain_rahsia, public.pemain_log, public.pemain_cubaan from public, anon, authenticated;

-- nombor daripada game: had bawah, had atas, tempat perpuluhan
create or replace function public.bk_had(v jsonb, a numeric, b numeric, d int default 0) returns numeric
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'number' then round(greatest(a, least(b, (v #>> '{}')::numeric)), d) else a end $$;

create or replace function public.bk(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  buat text := q->>'buat'; nm text := regexp_replace(btrim(coalesce(q->>'nama','')), '\s+', ' ', 'g'); kod text := coalesce(q->>'pin','');
  dev text := case when q->>'peranti' in ('Android','iPhone','Tablet','Komputer') then q->>'peranti' else 'Lain' end;
  p public.pemain; s public.pemain_rahsia; t text; k text; h text; r jsonb; pr text; n int; abc constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; b bytea; dr numeric; gu numeric;
begin
  if buat in ('daftar','masuk') then
    t := encode(extensions.gen_random_bytes(32), 'hex'); h := encode(extensions.digest(t, 'sha256'), 'hex');
  end if;

  if buat = 'daftar' then
    if nm !~ '^[A-Za-z0-9][A-Za-z0-9 _-]{2,11}$' then return '{"ok":false,"ralat":"nama"}'; end if;
    if kod !~ '^[0-9]{6}$' then return '{"ok":false,"ralat":"pin"}'; end if;
    if exists (select 1 from public.pemain x where lower(x.username) = lower(nm)) then return '{"ok":false,"ralat":"ada"}'; end if;
    insert into public.pemain_cubaan as c values ('daftar', 1, now() + interval '10 minutes')
      on conflict (kunci) do update set bil = case when c.tamat < now() then 1 else c.bil + 1 end, tamat = case when c.tamat < now() then excluded.tamat else c.tamat end returning bil into n;
    if n > 60 then return '{"ok":false,"ralat":"sibuk"}'; end if;
    loop
      b := extensions.gen_random_bytes(6); k := 'BK-';
      for i in 0..5 loop k := k || substr(abc, get_byte(b, i) % length(abc) + 1, 1); end loop;
      exit when not exists (select 1 from public.pemain x where x.id = k);
    end loop;
    begin
      insert into public.pemain (id, username, peranti) values (k, nm, dev);
    exception when unique_violation then return '{"ok":false,"ralat":"ada"}'; end;
    insert into public.pemain_rahsia (id, pin, token) values (k, extensions.crypt(kod, extensions.gen_salt('bf', 8)), array[h]);
    insert into public.pemain_log (id, username, tindakan, peranti) values (k, nm, 'Daftar', dev);
    return jsonb_build_object('ok', true, 'id', k, 'nama', nm, 'token', t, 'versi', 0);
  end if;

  if buat = 'masuk' then
    select * into p from public.pemain x where lower(x.username) = lower(nm) or x.id = upper(nm) order by (lower(x.username) = lower(nm)) desc limit 1;
    k := 'pin:' || coalesce(p.id, left(lower(nm), 20));
    -- kira cubaan dahulu supaya cubaan serentak pun terhad; dibuang semula bila PIN betul
    insert into public.pemain_cubaan as c values (k, 1, now() + interval '10 minutes')
      on conflict (kunci) do update set bil = case when c.tamat < now() then 1 else c.bil + 1 end, tamat = case when c.tamat < now() then excluded.tamat else c.tamat end returning bil into n;
    if n > 6 then return '{"ok":false,"ralat":"kunci"}'; end if;
    select * into s from public.pemain_rahsia x where x.id = p.id for update;
    if s.id is null or kod !~ '^[0-9]{6}$' or extensions.crypt(kod, s.pin) <> s.pin then return '{"ok":false,"ralat":"salah"}'; end if;
    delete from public.pemain_cubaan where kunci = k or tamat < now() - interval '1 day';
    if p.sekat then return '{"ok":false,"ralat":"sekat"}'; end if;
    update public.pemain_rahsia x set token = (x.token || h)[greatest(1, cardinality(x.token) - 2):] where x.id = p.id;
    update public.pemain x set akhir_main = now(), bil_main = x.bil_main + 1, peranti = dev where x.id = p.id;
    insert into public.pemain_log (id, username, tindakan, peranti) values (p.id, p.username, 'Log masuk', dev);
    return jsonb_build_object('ok', true, 'id', p.id, 'nama', p.username, 'token', t, 'versi', s.versi, 'progress', s.progress);
  end if;

  if buat is null or buat not in ('mula','simpan','keluar') then return '{"ok":false,"ralat":"permintaan"}'; end if;

  -- pemain yang sudah log masuk
  h := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
  select * into s from public.pemain_rahsia x where x.id = q->>'id' and h = any (x.token) for update;
  if s.id is null then return case when buat = 'keluar' then '{"ok":true}'::jsonb else '{"ok":false,"ralat":"sesi"}'::jsonb end; end if;
  select * into p from public.pemain x where x.id = s.id;

  if buat = 'keluar' then
    update public.pemain_rahsia x set token = array_remove(x.token, h) where x.id = s.id;
    insert into public.pemain_log (id, username, tindakan, peranti) values (p.id, p.username, 'Log keluar', dev);
    return '{"ok":true}';
  end if;
  if p.sekat then return '{"ok":false,"ralat":"sekat"}'; end if;

  if buat = 'mula' then
    update public.pemain x set akhir_main = now(), bil_main = x.bil_main + 1, peranti = dev where x.id = p.id;
    insert into public.pemain_log (id, username, tindakan, peranti) values (p.id, p.username, 'Main', dev);
    if random() < .02 then delete from public.pemain_log where masa < now() - interval '90 days'; end if;
    r := jsonb_build_object('ok', true, 'nama', p.username, 'versi', s.versi);
    if q->>'versi' is distinct from s.versi::text then r := r || jsonb_build_object('progress', s.progress); end if;
    return r;
  end if;

  -- simpan
  if q->>'versi' is distinct from s.versi::text then return jsonb_build_object('ok', false, 'ralat', 'lama', 'versi', s.versi, 'progress', s.progress); end if;
  pr := coalesce(q->>'progress', '');
  if length(pr) > 100000 or left(pr, 1) <> '{' then return '{"ok":false,"ralat":"besar"}'; end if;
  begin perform pr::jsonb; exception when others then return '{"ok":false,"ralat":"besar"}'; end;
  r := case when jsonb_typeof(q->'rekod') = 'object' then q->'rekod' else '{}'::jsonb end;
  dr := public.bk_had(r->'drag', 0, 99, 2); gu := public.bk_had(r->'gunung', 0, 9999, 1);
  update public.pemain_rahsia x set versi = x.versi + 1, progress = pr where x.id = p.id;
  update public.pemain x set akhir_main = now(),
    minit = x.minit + public.bk_had(q->'minit', 0, least(30, extract(epoch from now() - x.akhir_main) / 60 + 1)::numeric, 1),
    duit = public.bk_had(r->'duit', 0, 1e12), tahap_kedai = public.bk_had(r->'tahap', 1, 12), bil_kereta = public.bk_had(r->'kereta', 1, 99),
    kereta_utama = left(regexp_replace(coalesce(r->>'utama', ''), '[^A-Za-z0-9 ]', '', 'g'), 20),
    drag_terbaik = case when dr >= 8 then dr end, lawan_dikalahkan = public.bk_had(r->'lawan', 0, 99), bintang_drift = public.bk_had(r->'drift', 0, 99),
    gunung_terbaik = case when gu >= 30 then gu end, pelanggan = public.bk_had(r->'layan', 0, 1e9)
  where x.id = p.id;
  return jsonb_build_object('ok', true, 'versi', s.versi + 1);
end $$;
revoke all on function public.bk(jsonb), public.bk_had(jsonb, numeric, numeric, int) from public, anon, authenticated;
grant execute on function public.bk(jsonb) to anon;

-- Untuk pemilik (jalankan dalam SQL Editor):
--   tukar PIN : update public.pemain_rahsia set pin = extensions.crypt('123456', extensions.gen_salt('bf', 8)), token = '{}' where id = 'BK-XXXXXX';
--   sekat     : update public.pemain set sekat = true where id = 'BK-XXXXXX';
--   padam     : delete from public.pemain where id = 'BK-XXXXXX';
