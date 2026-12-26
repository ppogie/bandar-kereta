-- Jebat V8: siapa yang dapat dari Mesin Kapsul (untuk makluman dalam game) dan satu notifikasi pengenalan
create table if not exists public.jebat_log (
  no bigint generated always as identity, id text primary key references public.pemain(id) on delete cascade, masa timestamptz not null default now()
);
create index if not exists jebat_log_masa on public.jebat_log (masa desc);
alter table public.jebat_log enable row level security;
revoke all on public.jebat_log from public, anon, authenticated;

create or replace function public.jebat_catat() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- dikira hanya bila kereta baru muncul selepas putaran bertambah, jadi beli di pasar tidak dikira. Ralat di sini tidak boleh menghalang simpanan
  if new.progress ~ '"jebat": ?\{' and coalesce(old.progress, '') !~ '"jebat": ?\{' and left(old.progress, 1) = '{' then
    if coalesce((new.progress::jsonb->>'kp')::numeric, 0) > coalesce((old.progress::jsonb->>'kp')::numeric, 0) then
      insert into public.jebat_log (id) values (new.id) on conflict (id) do nothing;
    end if;
  end if;
  return null;
exception when others then return null;
end $$;
revoke all on function public.jebat_catat() from public, anon, authenticated;
drop trigger if exists jebat_catat on public.pemain_rahsia;
create trigger jebat_catat after update of progress on public.pemain_rahsia for each row execute function public.jebat_catat();

create or replace function public.jebat_baru(me text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('no', j.no, 'nama', p.username) from public.jebat_log j join public.pemain p on p.id = j.id
    where j.masa > now() - interval '10 minutes' and j.id <> me and not p.sekat order by j.masa desc limit 1 $$;
revoke all on function public.jebat_baru(text) from public, anon, authenticated;

-- satu notifikasi pengenalan, 27 Disember 2026 jam 12 tengah hari waktu Malaysia. Jadual ini membuang dirinya sendiri
create or replace function public.notis_jebat() returns boolean
language plpgsql security definer set search_path = '' as $$
declare k boolean := false;
begin
  if (now() at time zone 'Asia/Kuala_Lumpur')::date = date '2026-12-27' then
    k := public.notis_kirim('jebat', 'Jebat V8 dah sampai!', 'Muscle car LEGENDARY, sampai 480 HP. Cuba nasib di Mesin Kapsul, RM300 duit game sekali putar.');
  end if;
  perform cron.unschedule('notis-jebat');
  return k;
end $$;
revoke all on function public.notis_jebat() from public, anon, authenticated;
-- select cron.schedule('notis-jebat', '0 4 27 12 *', 'select public.notis_jebat()');
