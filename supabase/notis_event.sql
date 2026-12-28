-- Notifikasi automatik untuk setiap event: event harian 10 pagi, Drag Malam 7.45 malam (notis.sql), Car Meet bila buka, 2 jam sebelum tamat dan bila tamat
create or replace function public.notis_teks(d date, out tajuk text, out isi text) language plpgsql stable set search_path = '' as $$
declare j record;
begin
  select x.no, x.mula, x.tamat into j from public.ev_jadual(d) x;
  if j.no is null then return; end if;
  if j.no = 10 then
    if d = j.mula then tajuk := 'Raja Mingguan dah mula!'; isi := '7 hari kumpul mata dari drag, drift dan 4x4. Juara dapat RM50,000 dan lencana RAJA.';
    elsif d = j.tamat then tajuk := 'Raja Mingguan: hari terakhir!'; isi := 'Kejar mata terakhir sebelum 12 malam. Juara dapat RM50,000.'; end if;
    return;
  end if;
  tajuk := 'Event hari ini: ' || (array['Kelas Kereta Kecil','Drift Hujan','Serbuan Bengkel','Kejar Hantu','Kelas Kei Truck','Boss KrazyMen','Buru Harta','Garaj Tercantik','2 Lawan 2'])[j.no];
  isi := (array[
    'Lumba kereta kecil sahaja, tanpa had kuasa. Juara dapat RM20,000. Tamat 12 malam.',
    'Litar basah dan licin, markah drift x2. Juara dapat RM20,000. Tamat 12 malam.',
    '5 minit pelanggan laju, bayaran x3. Juara dapat RM20,000. Tamat 12 malam.',
    'Lawan bayang pemain drag terpantas. Satu cubaan sahaja! Tamat 12 malam.',
    'Semut 660 sahaja, di Turun Gunung. Belum ada lori? Boleh pinjam. Juara dapat RM20,000. Tamat 12 malam.',
    'KrazyMen datang! Semua pemain lawan dia, 10 serangan seorang. Tamat 12 malam.',
    'Cari kotak emas dalam garaj bandar dan garaj kawan. Tamat 12 malam.',
    'Hias garaj, sertai dan undi. Juara dapat RM20,000. Tamat 12 malam.',
    'Ajak 3 kawan main dalam satu bilik. Juara dapat RM20,000. Tamat 12 malam.'])[j.no];
end $$;
create or replace function public.notis_harian() returns boolean language plpgsql security definer set search_path = '' as $$
declare x record;
begin
  select * into x from public.notis_teks(public.ev_hari());
  if x.tajuk is null then return false; end if;
  return public.notis_kirim('harian', x.tajuk, x.isi);
end $$;
create or replace function public.notis_meet_buka(m public.meet) returns boolean language sql security definer set search_path = '' as $$
  select public.notis_kirim('meet', 'Car Meet dah dibuka!', 'Juara dapat RM' || to_char(m.juara, 'FM999,999,999') || '. Hantar kereta awak dan undi sebelum ' || to_char(m.tamat at time zone 'Asia/Kuala_Lumpur', 'FMDD/FMMM, FMHH12:MI')
    || case when extract(hour from m.tamat at time zone 'Asia/Kuala_Lumpur') < 12 then ' pagi.' when extract(hour from m.tamat at time zone 'Asia/Kuala_Lumpur') < 19 then ' petang.' else ' malam.' end) $$;
create or replace function public.notis_meet() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin perform public.notis_meet_buka(new); exception when others then null; end;
  return new;
end $$;
-- disemak setiap 15 minit; setiap Car Meet dapat satu peringatan dan satu notis tamat
create or replace function public.notis_meet_semak() returns boolean language plpgsql security definer set search_path = '' as $$
declare m public.meet;
begin
  select * into m from public.meet order by no desc limit 1;
  if m.no is null then return false; end if;
  if now() < m.tamat and now() >= m.tamat - interval '2 hours' and m.tamat - m.mula > interval '6 hours'
    and not exists (select 1 from public.notis_log x where x.jenis = 'meetakhir' and x.masa > m.mula) then
    return public.notis_kirim('meetakhir', 'Car Meet nak tamat!', 'Tinggal kurang 2 jam untuk undi. Juara dapat RM' || to_char(m.juara, 'FM999,999,999') || '.');
  elsif now() >= m.tamat and now() < m.tamat + interval '3 hours'
    and not exists (select 1 from public.notis_log x where x.jenis = 'meettutup' and x.masa > m.mula) then
    return public.notis_kirim('meettutup', 'Undian Car Meet dah tamat!', 'Tengok podium dan ambil hadiah awak dalam game.');
  end if;
  return false;
end $$;
revoke all on function public.notis_teks(date), public.notis_harian(), public.notis_meet_buka(public.meet), public.notis_meet(), public.notis_meet_semak() from public, anon, authenticated;
select cron.schedule('notis-harian', '0 2 * * *', 'select public.notis_harian()');
select cron.schedule('notis-meet', '*/15 * * * *', 'select public.notis_meet_semak()');
