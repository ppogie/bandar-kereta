-- Event 5 (Kei Truck) jadi Truck Meet khas Semut 660, sampai 12 malam. Lumba event 5 ditutup; hadiah masa yang dah direkod kekal.
alter table public.meet add column if not exists kelas text check (kelas ~ '^[a-z0-9]{2,16}$');

create or replace function public.bk_meet(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  perlu constant int := 30; hari constant interval := interval '7 days'; had constant int := 3;
  me public.pemain; m public.meet; l public.meet; k public.meet_kereta; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
  buat text := coalesce(q->>'buat', ''); n int; jum int; buka boolean; tempat int; hadiah int := 0; t0 date := public.ev_hari();
begin
  select x.* into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token);
  if me.id is null or me.sekat then return '{"ok":false,"ralat":"sesi"}'; end if;
  select count(*) into jum from public.pemain where not sekat;
  select * into m from public.meet order by no desc limit 1;
  if m.no is null and jum >= perlu then
    insert into public.meet (no, mula, tamat) values (1, now(), now() + hari) on conflict do nothing;
    select * into m from public.meet order by no desc limit 1;
  end if;
  -- hari event Kei Truck: buka Car Meet khas Semut 660 sekali, kalau tiada Car Meet lain sedang buka
  if (m.no is null or now() >= m.tamat) and (select j.no from public.ev_jadual(t0) j) = 5
    and not exists (select 1 from public.meet x where x.kelas = 'semut' and (x.mula at time zone 'Asia/Kuala_Lumpur')::date = t0) then
    insert into public.meet (no, mula, tamat, juara, kelas) values (coalesce(m.no, 0) + 1, now(), (t0 + 1)::timestamp at time zone 'Asia/Kuala_Lumpur', 20000, 'semut') on conflict do nothing;
    select * into m from public.meet order by no desc limit 1;
  end if;
  buka := m.no is not null and now() < m.tamat;

  if buat in ('masuk','undi') and not buka then return '{"ok":false,"ralat":"tutup"}'; end if;
  if buat = 'masuk' then
    if coalesce(q->>'jenis','') !~ '^[a-z0-9]{2,16}$' or jsonb_typeof(q->'rupa') is distinct from 'array' or length((q->'rupa')::text) > 200
      or exists (select 1 from jsonb_array_elements(q->'rupa') e where e::text !~ '^[0-9]{1,2}$') then return '{"ok":false,"ralat":"permintaan"}'; end if;
    if m.kelas is not null and q->>'jenis' <> m.kelas then return '{"ok":false,"ralat":"kelas"}'; end if;
    delete from public.meet_kereta x where x.no = m.no and x.id = me.id and (x.jenis, x.rupa) is distinct from (q->>'jenis', q->'rupa');
    insert into public.meet_kereta (no, id, jenis, rupa) values (m.no, me.id, q->>'jenis', q->'rupa') on conflict do nothing;
  elsif buat = 'undi' then
    if me.minit < 3 then return '{"ok":false,"ralat":"baru"}'; end if;
    if q->>'siapa' = me.id then return '{"ok":false,"ralat":"sendiri"}'; end if;
    perform 1 from public.pemain x where x.id = me.id for update;
    if not exists (select 1 from public.meet_kereta x where x.no = m.no and x.id = q->>'siapa') then return '{"ok":false,"ralat":"tiada"}'; end if;
    delete from public.meet_undi x where x.no = m.no and x.dari = me.id and x.untuk = q->>'siapa'; get diagnostics n = row_count;
    if n = 0 then
      if (select count(*) from public.meet_undi x where x.no = m.no and x.dari = me.id) >= had then return '{"ok":false,"ralat":"habis"}'; end if;
      insert into public.meet_undi (no, dari, untuk) values (m.no, me.id, q->>'siapa');
    end if;
  elsif buat = 'ambil' then
    -- hadiah paling lama yang belum diambil didahulukan, supaya tidak hilang bila Car Meet baru dibuka
    select z.* into l from public.meet z join public.meet_kereta y on y.no = z.no and y.id = me.id where not y.ambil and z.tamat <= now() order by z.no limit 1;
    if l.no is null then return case when buka then '{"ok":false,"ralat":"tutup"}'::jsonb else '{"ok":false,"ralat":"tiada"}'::jsonb end; end if;
    select * into k from public.meet_kereta x where x.no = l.no and x.id = me.id for update;
    if k.id is null or k.ambil then return '{"ok":false,"ralat":"tiada"}'; end if;
    select r.t into tempat from (select x.id, row_number() over (order by (select count(*) from public.meet_undi u where u.no = x.no and u.untuk = x.id) desc, x.masa, x.id) t
      from public.meet_kereta x join public.pemain p on p.id = x.id where x.no = l.no and not p.sekat) r where r.id = me.id;
    hadiah := case when tempat = 1 then l.juara when l.kelas is not null then case when tempat = 2 then 12000 when tempat = 3 then 8000 when tempat <= 10 then 4000 else 1000 end when tempat = 2 then 3000 when tempat = 3 then 1500 else 200 end;
    update public.meet_kereta x set ambil = true where x.no = l.no and x.id = me.id;
  elsif buat <> 'tengok' then return '{"ok":false,"ralat":"permintaan"}';
  end if;

  return jsonb_build_object('ok', true, 'jumlah', jum, 'perlu', perlu, 'hadiah', hadiah, 'tempat', tempat,
    'meet', case when m.no is null then null else jsonb_build_object('no', m.no, 'tamat', m.tamat, 'buka', buka, 'had', had, 'juara', m.juara, 'kelas', m.kelas) end,
    'lama', exists (select 1 from public.meet z join public.meet_kereta y on y.no = z.no and y.id = me.id where not y.ambil and z.tamat <= now() and z.no < m.no),
    'ambil', coalesce((select x.ambil from public.meet_kereta x where x.no = m.no and x.id = me.id), false),
    'undi', coalesce((select jsonb_agg(x.untuk) from public.meet_undi x where x.no = m.no and x.dari = me.id), '[]'::jsonb),
    'kereta', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'nama', z.username, 'jenis', z.jenis, 'rupa', z.rupa, 'hud', z.hud, 'gelar', z.gelar, 'hati', z.hati) order by z.hati desc, z.masa, z.id)
      from (select x.id, p.username, p.hud, p.gelar, x.jenis, x.rupa, x.masa, (select count(*) from public.meet_undi u where u.no = x.no and u.untuk = x.id) hati
        from public.meet_kereta x join public.pemain p on p.id = x.id where x.no = m.no and not p.sekat order by hati desc, x.masa limit 200) z), '[]'::jsonb));
end $$;

-- Car Meet event dibuka automatik lepas 12 malam: tiada notis tengah malam, notis harian 10 pagi dah beritahu
create or replace function public.notis_meet() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.kelas is null then begin perform public.notis_meet_buka(new); exception when others then null; end; end if;
  return new;
end $$;

create or replace function public.notis_meet_semak() returns boolean language plpgsql security definer set search_path = '' as $$
declare m public.meet; tidur interval; nm text;
begin
  select * into m from public.meet order by no desc limit 1;
  if m.no is null then return false; end if;
  nm := case when m.kelas is null then 'Car Meet' else 'Truck Meet' end;
  tidur := case when m.kelas is null then interval '0' else interval '9 hours' end; -- event tamat 12 malam, notis podium tunggu 9 pagi
  if now() < m.tamat and now() >= m.tamat - interval '2 hours' and m.tamat - m.mula > interval '6 hours'
    and not exists (select 1 from public.notis_log x where x.jenis = 'meetakhir' and x.masa > m.mula) then
    return public.notis_kirim('meetakhir', nm || ' nak tamat!', 'Tinggal kurang 2 jam untuk undi. Juara dapat RM' || to_char(m.juara, 'FM999,999,999') || '.');
  elsif now() >= m.tamat + tidur and now() < m.tamat + tidur + interval '3 hours'
    and not exists (select 1 from public.notis_log x where x.jenis = 'meettutup' and x.masa > m.mula) then
    return public.notis_kirim('meettutup', 'Undian ' || nm || ' dah tamat!', 'Tengok podium dan ambil hadiah awak dalam game.');
  end if;
  return false;
end $$;

do $do$
declare d text; e text;
begin
  select pg_get_functiondef('public.bk_event(jsonb)'::regprocedure) into d;
  if position('e = 5 then return' in d) = 0 then
    e := replace(d, $a$      if e = 7 and k like 'BK-%' and not exists$a$, $a$      if e = 5 then return '{"ok":false,"ralat":"tutup"}'; end if;
      if e = 7 and k like 'BK-%' and not exists$a$);
    if e = d then raise exception 'bk_event tak sepadan'; end if; execute e;
  end if;
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'notis_teks';
  if position('Truck Meet' in d) = 0 then
    e := replace(replace(d, $a$'Kelas Kei Truck'$a$, $a$'Truck Meet'$a$), $a$'Semut 660 sahaja, di Turun Gunung. Belum ada lori? Boleh pinjam. Juara dapat RM20,000. Tamat 12 malam.'$a$, $a$'Hias Semut 660 awak, hantar ke tapak dan undi yang paling cantik. Juara dapat RM20,000. Tamat 12 malam.'$a$);
    if position('Hias Semut 660' in e) = 0 or position('Truck Meet' in e) = 0 then raise exception 'notis_teks tak sepadan'; end if; execute e;
  end if;
end $do$;
