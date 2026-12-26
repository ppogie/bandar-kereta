-- Boss KrazyMen: sesi khas yang boleh dibuka bila-bila masa (selain event ke-6 dalam jadual harian). Satu sesi pada satu masa
create table if not exists public.boss_sesi (no bigint generated always as identity primary key, mula timestamptz not null default now(), tamat timestamptz not null, hp int not null check (hp > 0), akhir text references public.pemain(id) on delete set null);
create table if not exists public.boss_main (no bigint not null references public.boss_sesi(no) on delete cascade, id text not null references public.pemain(id) on delete cascade, nilai int not null default 0, cubaan int not null default 0, masa timestamptz not null default now(), ambil timestamptz, primary key (no, id));
alter table public.boss_main add column if not exists menang int not null default 0; -- sekurang-kurangnya 1 untuk layak dapat supercar
create index if not exists boss_main_id on public.boss_main (id); create index if not exists boss_sesi_akhir on public.boss_sesi (akhir);
alter table public.boss_sesi enable row level security; alter table public.boss_main enable row level security;
revoke all on public.boss_sesi, public.boss_main from public, anon, authenticated;

create or replace function public.bk_boss(q jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me text; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex'); b text := coalesce(q->>'buat', ''); s public.boss_sesi; l public.boss_sesi; r public.boss_main; kena int; pk int; duit int := 0; t int; buka boolean;
begin
  select x.id into me from public.pemain x join public.pemain_rahsia y on y.id = x.id where x.id = q->>'id' and h = any (y.token) and not x.sekat;
  if me is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  if b not in ('tengok', 'hantar', 'ambil') then return '{"ok":false,"ralat":"permintaan"}'; end if;
  select * into s from public.boss_sesi x where x.mula <= now() order by x.no desc limit 1;
  -- hadiah sesi lama yang belum diambil didahulukan, supaya tidak hilang bila sesi baru dibuka
  if b in ('tengok', 'ambil') then
    select z.* into l from public.boss_sesi z join public.boss_main y on y.no = z.no and y.id = me where z.no < s.no and y.ambil is null and y.cubaan > 0 order by z.no limit 1;
    if l.no is not null then s := l; end if;
  end if;
  if s.no is null then return '{"ok":true,"boss":null}'; end if;
  if b = 'hantar' then
    if coalesce(q->>'nilai', '') !~ '^(3|1[0-5])$' then return '{"ok":false,"ralat":"permintaan"}'; end if;
    select * into s from public.boss_sesi x where x.no = s.no for update; -- satu pukulan pada satu masa
    if now() >= s.tamat then return '{"ok":false,"ralat":"tutup"}'; end if;
    select coalesce(sum(x.nilai), 0) into kena from public.boss_main x where x.no = s.no;
    if kena >= s.hp then return '{"ok":false,"ralat":"tumbang"}'; end if;
    insert into public.boss_main (no, id) values (s.no, me) on conflict do nothing;
    select * into r from public.boss_main x where x.no = s.no and x.id = me for update;
    if r.cubaan >= 10 then return '{"ok":false,"ralat":"dah"}'; end if;
    if r.cubaan > 0 and r.masa > now() - interval '12 seconds' then return '{"ok":false,"ralat":"banyak"}'; end if; -- satu lumba ambil lebih 15 saat
    pk := (q->>'nilai')::int; duit := case when pk >= 10 then 500 else 100 end; if s.hp - kena <= s.hp * .25 then pk := pk * 2; end if;
    update public.boss_main x set nilai = x.nilai + pk, cubaan = x.cubaan + 1, menang = x.menang + case when (q->>'nilai')::int >= 10 then 1 else 0 end, masa = now() where x.no = s.no and x.id = me;
    if kena + pk >= s.hp then update public.boss_sesi x set akhir = me where x.no = s.no; duit := duit + 5000;
    elsif s.hp - kena > s.hp * .25 and s.hp - kena - pk <= s.hp * .25 then
      begin perform public.notis_kirim('bossnazak', 'KrazyMen nak tumbang!', 'Nyawa tinggal 25%. Serangan sekarang x2, masuk habiskan dia!'); exception when others then null; end; end if;
  end if;
  select coalesce(sum(x.nilai), 0) into kena from public.boss_main x where x.no = s.no;
  select * into s from public.boss_sesi x where x.no = s.no;
  buka := now() < s.tamat and kena < s.hp and l.no is null;
  if b = 'ambil' then
    if buka then return '{"ok":false,"ralat":"tutup"}'; end if;
    select z.t into t from (select x.id, rank() over (order by x.nilai desc, x.masa) t from public.boss_main x join public.pemain p on p.id = x.id where x.no = s.no and not p.sekat) z where z.id = me;
    update public.boss_main x set ambil = now() where x.no = s.no and x.id = me and x.ambil is null and x.cubaan > 0; if not found then return '{"ok":false,"ralat":"dah"}'; end if;
    duit := case when kena >= s.hp then 10000 + case t when 1 then 10000 when 2 then 6000 when 3 then 3000 else 0 end else 3000 end;
  end if;
  select * into r from public.boss_main x where x.no = s.no and x.id = me;
  return jsonb_build_object('ok', true, 'kini', floor(extract(epoch from now()) * 1000), 'duit', duit, 'pukul', pk, 'super', b = 'ambil' and kena >= s.hp and r.menang > 0, 'buka', buka, 'no', s.no, 'tamat', floor(extract(epoch from s.tamat) * 1000),
    'boss', jsonb_build_object('hp', s.hp, 'kena', kena, 'akhir', (select p.username from public.pemain p where p.id = s.akhir)),
    'saya', case when r.id is not null then jsonb_build_object('nilai', r.nilai, 'cubaan', r.cubaan, 'menang', r.menang, 'ambil', r.ambil is not null) end,
    'hadiah', not buka and r.id is not null and r.ambil is null and r.cubaan > 0,
    'atas', coalesce((select jsonb_agg(jsonb_build_object('no', z.t, 'nama', z.username, 'nilai', z.nilai, 'saya', z.id = me) order by z.t) from (select x.id, p.username, x.nilai, rank() over (order by x.nilai desc, x.masa) t from public.boss_main x join public.pemain p on p.id = x.id where x.no = s.no and not p.sekat order by t limit 10) z), '[]'::jsonb));
end $$;
revoke all on function public.bk_boss(jsonb) from public, anon, authenticated; grant execute on function public.bk_boss(jsonb) to anon;

-- setiap sesi baru dihantar notifikasi sendiri. Buka sesi: insert into public.boss_sesi (tamat, hp) values ('2026-12-27 00:00+08', 880);
create or replace function public.notis_boss() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin perform public.notis_kirim('boss', 'KrazyMen dah muncul!', 'Boss fight baru: 3 trek dalam 1 lumba. Buka Lumba, serang dia sebelum ' || case when to_char(new.tamat at time zone 'Asia/Kuala_Lumpur', 'HH24:MI') = '00:00' then '12 tengah malam' else to_char(new.tamat at time zone 'Asia/Kuala_Lumpur', 'FMHH12:MI AM') end || '. Hadiah RM10,000!'); exception when others then null; end;
  return new;
end $$;
revoke all on function public.notis_boss() from public, anon, authenticated;
create or replace trigger notis_boss after insert on public.boss_sesi for each row execute function public.notis_boss();
