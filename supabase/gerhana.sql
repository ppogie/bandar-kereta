-- Gerhana: siapa yang dapat (hadiah Raja PRO Drag Malam), untuk makluman dan senarai pemilik dalam game
create table if not exists public.gerhana_log (
  no bigint generated always as identity, id text primary key references public.pemain(id) on delete cascade, masa timestamptz not null default now()
);
alter table public.gerhana_log enable row level security;
revoke all on public.gerhana_log from public, anon, authenticated;

create or replace function public.gerhana_catat() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- mesti dah menang Drag Malam semasa tempoh PRO. Ralat di sini tidak boleh menghalang simpanan
  if new.progress ~ '"gerhana": ?\{' and coalesce(old.progress, '') !~ '"gerhana": ?\{'
    and exists (select 1 from public.malam m where m.id = new.id and m.tarikh between date '2026-12-27' and date '2027-01-02') then
    insert into public.gerhana_log (id) values (new.id) on conflict (id) do nothing;
  end if;
  return null;
exception when others then return null;
end $$;
revoke all on function public.gerhana_catat() from public, anon, authenticated;
drop trigger if exists gerhana_catat on public.pemain_rahsia;
create trigger gerhana_catat after update of progress on public.pemain_rahsia for each row execute function public.gerhana_catat();

create or replace function public.gerhana_info(me text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'raja', (select coalesce(jsonb_agg(z.username order by z.no), '[]') from (select g.no, p.username from public.gerhana_log g join public.pemain p on p.id = g.id where not p.sekat order by g.no limit 20) z),
    'baru', (select jsonb_build_object('no', g.no, 'nama', p.username) from public.gerhana_log g join public.pemain p on p.id = g.id where g.masa > now() - interval '10 minutes' and g.id <> me and not p.sekat order by g.no desc limit 1)) $$;
revoke all on function public.gerhana_info(text) from public, anon, authenticated;

create or replace function public.bk_malam(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me text; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex'); kl timestamp := now() at time zone 'Asia/Kuala_Lumpur'; t date; n int;
begin
  select x.id into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and not x.sekat;
  if me is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  -- lumba yang bermula sebelum 12 diberi 10 minit untuk habis
  t := case when extract(hour from kl) >= 21 then kl::date when extract(hour from kl) = 0 and extract(minute from kl) < 10 then kl::date - 1 end;
  if q->>'buat' = 'menang' then
    if t is null then return '{"ok":false,"ralat":"tutup"}'; end if;
    insert into public.malam (id, tarikh) values (me, t) on conflict do nothing; get diagnostics n = row_count;
    if n = 0 then return '{"ok":false,"ralat":"dah"}'; end if;
  elsif q->>'buat' is distinct from 'tengok' then return '{"ok":false,"ralat":"permintaan"}'; end if;
  return jsonb_build_object('ok', true, 'kini', floor(extract(epoch from now()) * 1000), 'dah', exists (select 1 from public.malam x where x.id = me and x.tarikh = coalesce(t, kl::date)))
    || public.gerhana_info(me);
end $$;
revoke all on function public.bk_malam(jsonb) from public, anon, authenticated;
grant execute on function public.bk_malam(jsonb) to anon;
