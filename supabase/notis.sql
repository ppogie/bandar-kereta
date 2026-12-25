-- Notifikasi telefon (Web Push). Kunci dijana oleh fungsi "notis" di server dan tidak pernah dihantar keluar.
create table if not exists public.notis_tetap (satu boolean primary key default true check (satu), kunci text not null default encode(extensions.gen_random_bytes(24), 'hex'), awam text, rahsia jsonb);
insert into public.notis_tetap default values on conflict do nothing;
create table if not exists public.notis_langgan (endpoint text primary key, id text not null references public.pemain(id) on delete cascade, p256dh text not null, auth text not null, masa timestamptz not null default now());
create index if not exists notis_langgan_id on public.notis_langgan (id);
create table if not exists public.notis_log (no bigint generated always as identity primary key, masa timestamptz not null default now(), jenis text not null, tajuk text not null, isi text not null, siapa text references public.pemain(id) on delete cascade, hantar int, gagal int);
create index if not exists notis_log_siapa on public.notis_log (siapa);
alter table public.notis_tetap enable row level security; alter table public.notis_langgan enable row level security; alter table public.notis_log enable row level security;
revoke all on public.notis_tetap, public.notis_langgan, public.notis_log from public, anon, authenticated;
grant select, insert, update, delete on public.notis_tetap, public.notis_langgan, public.notis_log to service_role;

-- hantar kepada semua, atau seorang (siapa). Had sehari: setiap jenis sekali. Hanya nombor log dihantar kepada fungsi
create or replace function public.notis_kirim(j text, t text, b text, s text default null) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n bigint; hari timestamptz := date_trunc('day', now() at time zone 'Asia/Kuala_Lumpur') at time zone 'Asia/Kuala_Lumpur';
begin
  if s is null then
    perform pg_advisory_xact_lock(778101);
    if exists (select 1 from public.notis_log x where x.jenis = j and x.siapa is null and x.masa >= hari) then return false; end if;
  end if;
  insert into public.notis_log (jenis, tajuk, isi, siapa) values (j, t, b, s) returning no into n;
  perform net.http_post(url := 'https://yddfiisupszfhauuklaa.supabase.co/functions/v1/notis', body := jsonb_build_object('no', n),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-kunci', (select x.kunci from public.notis_tetap x)), timeout_milliseconds := 30000);
  return true;
end $$;
revoke all on function public.notis_kirim(text, text, text, text) from public, anon, authenticated;

create or replace function public.notis_malam() returns boolean
language sql security definer set search_path = '' as $$
  select public.notis_kirim('malam', 'Drag Malam mula 15 minit lagi!',
    case when (now() at time zone 'Asia/Kuala_Lumpur')::date = date '2026-12-25' then 'Kalahkan 5 lawan, menang Gagak V8 (malam ini sahaja) dan RM15,000. Tutup pukul 12.' else 'Kalahkan 5 lawan, menang Halilintar GT dan RM10,000. Tutup pukul 12.' end) $$;
revoke all on function public.notis_malam() from public, anon, authenticated;

-- Car Meet dibuka: beritahu semua. Masalah notifikasi tidak boleh menghalang event
create or replace function public.notis_meet() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin perform public.notis_kirim('meet', 'Car Meet dah dibuka!', 'Hantar kereta awak dan undi yang paling cantik. Voting 7 hari.'); exception when others then null; end;
  return new;
end $$;
revoke all on function public.notis_meet() from public, anon, authenticated;
create or replace trigger notis_meet after insert on public.meet for each row execute function public.notis_meet();

create or replace function public.bk_notis(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.pemain; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex'); buat text := coalesce(q->>'buat', ''); e text := q->>'endpoint'; n int;
begin
  select x.* into p from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token);
  if p.id is null or p.sekat then return '{"ok":false,"ralat":"sesi"}'; end if;
  if buat = 'kunci' then return jsonb_build_object('ok', true, 'awam', (select x.awam from public.notis_tetap x)); end if;
  if buat = 'langgan' then
    -- hanya pelayan notifikasi pelayar yang sebenar diterima
    if e is null or length(e) > 1000 or e !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)/'
      or coalesce(q->>'p256dh','') !~ '^[A-Za-z0-9_-]{87}$' or coalesce(q->>'auth','') !~ '^[A-Za-z0-9_-]{22}$' then return '{"ok":false,"ralat":"permintaan"}'; end if;
    insert into public.notis_langgan (endpoint, id, p256dh, auth) values (e, p.id, q->>'p256dh', q->>'auth') on conflict (endpoint) do update set id = excluded.id, p256dh = excluded.p256dh, auth = excluded.auth, masa = now();
    delete from public.notis_langgan x where x.id = p.id and x.endpoint not in (select y.endpoint from public.notis_langgan y where y.id = p.id order by y.masa desc limit 5);
    if q->'uji' = 'true'::jsonb and (select count(*) from public.notis_log x where x.siapa = p.id and x.masa > now() - interval '1 day') < 5 then
      perform public.notis_kirim('uji', 'Notifikasi dah hidup!', 'Kami beritahu awak bila event nak mula. Jumpa di garaj, ' || p.username || '.', p.id); end if;
    return '{"ok":true}';
  end if;
  if buat = 'henti' then delete from public.notis_langgan x where x.endpoint = e and x.id = p.id; return '{"ok":true}'; end if;
  if not p.admin then return '{"ok":false,"ralat":"permintaan"}'; end if;
  if buat = 'hantar' then
    if length(btrim(coalesce(q->>'tajuk',''))) not between 3 and 40 or length(btrim(coalesce(q->>'isi',''))) not between 3 and 140 then return '{"ok":false,"ralat":"permintaan"}'; end if;
    if not public.notis_kirim('admin', btrim(q->>'tajuk'), btrim(q->>'isi')) then return '{"ok":false,"ralat":"had"}'; end if;
  elsif buat <> 'kira' then return '{"ok":false,"ralat":"permintaan"}'; end if;
  return jsonb_build_object('ok', true, 'peranti', (select count(*) from public.notis_langgan), 'pemain', (select count(distinct x.id) from public.notis_langgan x),
    'log', coalesce((select jsonb_agg(to_jsonb(t)) from (select x.masa, x.tajuk, x.hantar, x.gagal from public.notis_log x where x.siapa is null order by x.no desc limit 3) t), '[]'::jsonb));
end $$;
revoke all on function public.bk_notis(jsonb) from public, anon, authenticated;
grant execute on function public.bk_notis(jsonb) to anon;
