-- Sandaran harian progress pemain: 14 hari terakhir, setiap 4 pagi waktu Malaysia. PIN dan token tidak disalin.
create table if not exists public.salinan (
  id text not null references public.pemain(id) on delete cascade, hari date not null, versi int not null, progress text not null, primary key (id, hari)
);
alter table public.salinan enable row level security;
revoke all on public.salinan from public, anon, authenticated;

create or replace function public.salinan_buat() returns int
language plpgsql security definer set search_path = '' as $$
declare n int; h date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
  insert into public.salinan (id, hari, versi, progress) select s.id, h, s.versi, s.progress from public.pemain_rahsia s where left(s.progress, 1) = '{'
    on conflict (id, hari) do nothing;
  get diagnostics n = row_count;
  delete from public.salinan x where x.hari < h - 14;
  return n;
end $$;
revoke all on function public.salinan_buat() from public, anon, authenticated;

-- Pulihkan seorang pemain. Jalankan dalam SQL Editor: select public.salinan_pulih('username', '2026-12-28');
create or replace function public.salinan_pulih(nama text, tarikh date) returns text
language plpgsql security definer set search_path = '' as $$
declare i text; x public.salinan;
begin
  select p.id into i from public.pemain p where lower(p.username) = lower(nama);
  if i is null then return 'Pemain tidak dijumpai'; end if;
  select * into x from public.salinan s where s.id = i and s.hari = tarikh;
  if x.id is null then return 'Tiada sandaran pada tarikh itu'; end if;
  update public.pemain_rahsia s set progress = x.progress, versi = s.versi + 1 where s.id = i;
  return 'Siap. Pemain perlu buka semula game';
end $$;
revoke all on function public.salinan_pulih(text, date) from public, anon, authenticated;
