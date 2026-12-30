-- Sambutan 100 pemain: dibuka sendiri bila pemain ke-100 mendaftar. Tuntutan sekali seorang, 14 hari.
create table if not exists public.sambutan (no int primary key, mula timestamptz not null default now());
create table if not exists public.sambutan_ambil (no int not null references public.sambutan(no), id text not null references public.pemain(id) on delete cascade, masa timestamptz not null default now(), primary key (no, id));
alter table public.sambutan enable row level security; alter table public.sambutan_ambil enable row level security;
revoke all on public.sambutan, public.sambutan_ambil from anon, authenticated;

create or replace function public.bk_sambut(q jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me public.pemain; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex'); s public.sambutan; n int; u int; j int; duit int := 0; pm int := 0; baru int; b text := coalesce(q->>'buat','');
begin
  select x.* into me from public.pemain x join public.pemain_rahsia y on y.id = x.id where x.id = q->>'id' and h = any (y.token) and not x.sekat;
  if me.id is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  if b not in ('tengok','ambil') then return '{"ok":false,"ralat":"permintaan"}'; end if;
  select count(*) into n from public.pemain x where not x.sekat;
  if n >= 100 then insert into public.sambutan (no) values (100) on conflict do nothing; end if;
  select * into s from public.sambutan x where x.no = 100;
  if s.no is null then return jsonb_build_object('ok', true, 'n', n, 'buka', false); end if;
  j := extract(hour from now() at time zone 'Asia/Kuala_Lumpur');
  if j between 9 and 21 and now() < s.mula + interval '3 days' and not exists (select 1 from public.notis_log x where x.jenis = 'seratus') then
    begin perform public.notis_kirim('seratus', 'Kita dah 100 pemain!', 'Terima kasih semua! Masuk game dan ambil hadiah RM10,000 dan 10 permata.'); exception when others then null; end; end if;
  if b = 'ambil' then
    if now() >= s.mula + interval '14 days' then return '{"ok":false,"ralat":"tutup"}'; end if;
    if me.minit < 3 then return '{"ok":false,"ralat":"baru"}'; end if;
    insert into public.sambutan_ambil (no, id) values (100, me.id) on conflict do nothing; get diagnostics baru = row_count;
    if baru = 0 then return '{"ok":false,"ralat":"dah"}'; end if;
    duit := 10000; pm := 10;
  end if;
  select count(*) + 1 into u from public.pemain x where not x.sekat and (x.daftar, x.id) < (me.daftar, me.id);
  return jsonb_build_object('ok', true, 'n', n, 'buka', now() < s.mula + interval '14 days', 'mula', floor(extract(epoch from s.mula) * 1000), 'kini', floor(extract(epoch from now()) * 1000), 'urut', u, 'minit', me.minit, 'duit', duit, 'pm', pm,
    'ambil', exists (select 1 from public.sambutan_ambil a where a.no = 100 and a.id = me.id));
end $$;
revoke all on function public.bk_sambut(jsonb) from public, authenticated; grant execute on function public.bk_sambut(jsonb) to anon, service_role;

do $do$
declare d text; e text;
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'profil_json';
  if position('awal' in d) = 0 then
    e := replace(d, $a$'nama', t.username,$a$, $a$'nama', t.username, 'awal', exists (select 1 from public.sambutan s where s.no = 100) and (select count(*) from public.pemain y where not y.sekat and (y.daftar, y.id) < (t.daftar, t.id)) < 100,$a$);
    if e = d then raise exception 'profil_json tak sepadan'; end if; execute e;
  end if;
  select pg_get_functiondef('public.bk_kad(jsonb)'::regprocedure) into d;
  if position('awal' in d) = 0 then
    e := replace(d, $a$'nama', r->>'nama',$a$, $a$'nama', r->>'nama', 'awal', r->'awal',$a$);
    if e = d then raise exception 'bk_kad tak sepadan'; end if; execute e;
  end if;
end $do$;
