-- Matahari: siapa yang dapat (hadiah lawan terakhir Fasa 3 Drag Malam), untuk makluman dan senarai pemilik dalam game
create table if not exists public.matahari_log (
  no bigint generated always as identity, id text primary key references public.pemain(id) on delete cascade, masa timestamptz not null default now()
);
alter table public.matahari_log enable row level security;
revoke all on public.matahari_log from public, anon, authenticated;

create or replace function public.matahari_catat() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- mesti dah habis Fasa 3 dan pernah menang Drag Malam. Ralat di sini tidak boleh menghalang simpanan
  if new.progress ~ '"matahari": ?\{' and new.progress ~ '"mp3": ?3[,}]' and coalesce(old.progress, '') !~ '"matahari": ?\{'
    and exists (select 1 from public.malam m where m.id = new.id and m.tarikh >= date '2026-12-27') then
    insert into public.matahari_log (id) values (new.id) on conflict (id) do nothing;
  end if;
  return null;
exception when others then return null;
end $$;
revoke all on function public.matahari_catat() from public, anon, authenticated;
drop trigger if exists matahari_catat on public.pemain_rahsia;
create trigger matahari_catat after update of progress on public.pemain_rahsia for each row execute function public.matahari_catat();

create or replace function public.gerhana_info(me text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'raja', (select coalesce(jsonb_agg(z.username order by z.no), '[]') from (select g.no, p.username from public.gerhana_log g join public.pemain p on p.id = g.id where not p.sekat order by g.no limit 20) z),
    'suria', (select coalesce(jsonb_agg(z.username order by z.no), '[]') from (select g.no, p.username from public.matahari_log g join public.pemain p on p.id = g.id where not p.sekat order by g.no limit 20) z),
    'set', (select t.isi from public.tetapan t),
    'baru', (select jsonb_build_object('no', g.no, 'nama', p.username) from public.gerhana_log g join public.pemain p on p.id = g.id where g.masa > now() - interval '10 minutes' and g.id <> me and not p.sekat order by g.no desc limit 1),
    'baruS', (select jsonb_build_object('no', g.no, 'nama', p.username) from public.matahari_log g join public.pemain p on p.id = g.id where g.masa > now() - interval '10 minutes' and g.id <> me and not p.sekat order by g.no desc limit 1)) $$;
revoke all on function public.gerhana_info(text) from public, anon, authenticated;
