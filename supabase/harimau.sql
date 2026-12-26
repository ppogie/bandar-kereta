-- pengumuman Harimau X ke telefon, sekali sahaja: 27 Dis 2026, 5 petang waktu Malaysia
create or replace function public.notis_harimau() returns boolean
language plpgsql security definer set search_path = '' as $$
declare k boolean := false;
begin
  if (now() at time zone 'Asia/Kuala_Lumpur')::date = date '2026-12-27' then
    k := public.notis_kirim('harimau', 'Harimau X dah sampai!', 'Supercar LEGENDARY putih berkilat, tiga cakaran. Kumpul 1,200 serpihan rare daripada pelanggan VIP dan bina di Kedai.');
  end if;
  perform cron.unschedule('notis-harimau');
  return k;
end $$;
revoke all on function public.notis_harimau() from public, anon, authenticated;
