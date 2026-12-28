-- Event harian: 10 event bergilir mulai 26 Dis 2026 (waktu Malaysia). Hari 1-9 satu event sehari, kemudian Raja Mingguan 7 hari, kemudian ulang.
create table if not exists public.ev_main (
  mula date not null, id text not null references public.pemain(id) on delete cascade, nilai numeric not null default 0, data jsonb not null default '{}',
  cubaan int not null default 0, masa timestamptz not null default now(), ambil timestamptz, primary key (mula, id)
);
create table if not exists public.ev_undi (
  mula date not null, dari text not null references public.pemain(id) on delete cascade, untuk text not null references public.pemain(id) on delete cascade, primary key (mula, dari, untuk)
);
alter table public.ev_main enable row level security;
alter table public.ev_undi enable row level security;
revoke all on public.ev_main, public.ev_undi from public, anon, authenticated;

create or replace function public.ev_hari() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Kuala_Lumpur')::date $$;
create or replace function public.ev_jadual(t date, out no int, out mula date, out tamat date) language plpgsql immutable set search_path = '' as $$
declare c int := t - date '2026-12-26';
begin
  if c < 0 then return; end if;
  c := c % 16;
  if c < 9 then no := c + 1; mula := t; tamat := t; else no := 10; mula := t - (c - 9); tamat := mula + 6; end if;
end $$;

-- kedudukan. 1,4,5,9: masa paling rendah. 2,3,6,7: nilai paling tinggi. 8: undi. 10: mata daripada tiga papan
create or replace function public.ev_papan(m date, e int) returns table (id text, nilai numeric, tempat bigint) language plpgsql stable set search_path = '' as $$
begin
  if e = 10 then
    return query with b as (select x.id, (x.data->>'drag')::numeric a, (x.data->>'drift')::numeric b, (x.data->>'gunung')::numeric c from public.ev_main x join public.pemain p on p.id = x.id where x.mula = m and not p.sekat),
      s as (select b.id, (case when b.a is null then 0 else greatest(1, 11 - rank() over (order by b.a nulls last)) end + case when b.b is null then 0 else greatest(1, 11 - rank() over (order by b.b desc nulls last)) end
        + case when b.c is null then 0 else greatest(1, 11 - rank() over (order by b.c nulls last)) end)::numeric v from b)
      select s.id, s.v, rank() over (order by s.v desc) from s;
  elsif e = 8 then
    return query select x.id, (select count(*) from public.ev_undi u where u.mula = m and u.untuk = x.id)::numeric, rank() over (order by (select count(*) from public.ev_undi u where u.mula = m and u.untuk = x.id) desc)
      from public.ev_main x join public.pemain p on p.id = x.id where x.mula = m and not p.sekat;
  elsif e in (1, 4, 5, 9) then
    return query select x.id, x.nilai, rank() over (order by x.nilai) from public.ev_main x join public.pemain p on p.id = x.id where x.mula = m and not p.sekat;
  else
    return query select x.id, x.nilai, rank() over (order by x.nilai desc) from public.ev_main x join public.pemain p on p.id = x.id where x.mula = m and not p.sekat;
  end if;
end $$;
-- boss KrazyMen: nyawa ditetapkan pada serangan pertama, ikut bilangan pemain yang aktif 3 hari lepas
create table if not exists public.ev_boss (mula date primary key, hp int not null, akhir text references public.pemain(id) on delete set null);
create index if not exists ev_boss_akhir on public.ev_boss (akhir);
alter table public.ev_boss enable row level security; revoke all on public.ev_boss from public, anon, authenticated;
create or replace function public.ev_nyawa(m date) returns int language sql stable set search_path = '' as $$
  select coalesce((select b.hp from public.ev_boss b where b.mula = m), greatest(240, least(4000, 20 * (select count(*)::int from public.pemain p where not p.sekat and p.akhir_main > now() - interval '3 days')))) $$;
revoke all on function public.ev_nyawa(date) from public, anon, authenticated;
create or replace function public.ev_hadiah(m date, e int, t bigint) returns int language plpgsql stable set search_path = '' as $$
begin
  if e in (4, 7) then return 0; end if;
  if e = 6 then return case when (select coalesce(sum(x.nilai), 0) from public.ev_main x where x.mula = m) >= public.ev_nyawa(m) then 10000 + case t when 1 then 10000 when 2 then 6000 when 3 then 3000 else 0 end else 3000 end; end if;
  if e = 10 then return case when t = 1 then 50000 when t = 2 then 30000 when t = 3 then 20000 when t <= 10 then 8000 else 2000 end; end if;
  return case when t = 1 then 20000 when t = 2 then 12000 when t = 3 then 8000 when t <= 10 then 4000 else 1000 end;
end $$;

-- rupa kereta dan garaj seorang pemain (dipakai oleh lawatan kawan dan event garaj)
create or replace function public.profil_json(sid text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare t public.pemain; pr jsonb;
begin
  select x.* into t from public.pemain x where x.id = sid and not x.sekat;
  if t.id is null then return '{"ok":false,"ralat":"tiada"}'; end if;
  select case when left(s.progress, 1) = '{' then s.progress::jsonb end into pr from public.pemain_rahsia s where s.id = t.id;
  return jsonb_build_object('ok', true, 'id', t.id, 'nama', t.username, 'utama', left(coalesce(pr->>'cur', ''), 16), 'drag', t.drag_terbaik,
    'kereta', case when jsonb_typeof(pr->'cars') = 'object' then coalesce((select jsonb_agg(jsonb_build_object('jenis', c.key, 'rupa', c.r)) from (
      select e.key, (select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb) from (select * from jsonb_each(e.value) limit 60) f where f.key ~ '^[a-z]{2,6}$' and f.value::text ~ '^[0-9]{1,2}$') r
      from jsonb_each(pr->'cars') e where e.key ~ '^[a-z0-9]{2,16}$' and jsonb_typeof(e.value) = 'object' limit 40) c), '[]'::jsonb) else '[]'::jsonb end,
    'garaj', case when pr is null then null else jsonb_build_object(
      'size', case when pr->>'size' ~ '^[0-9]$' then (pr->>'size')::int else 1 end, 'sr', pr->'sr' = 'true'::jsonb, 'v', case when pr->>'v' ~ '^[0-9]$' then (pr->>'v')::int else 0 end,
      'chg', case when pr->>'chg' ~ '^[0-9]$' then (pr->>'chg')::int else 0 end, 'cuci', coalesce(pr->'upg'->>'cuci', '0') ~ '^[1-9]$',
      'lt', (select jsonb_agg(case when pr->'lt'->a.k->>b.i ~ '^[0-9]{1,2}$' then (pr->'lt'->a.k->>b.i)::int else 0 end order by a.k, b.i) from (values ('g'), ('u')) a(k), (values (0), (1)) b(i)),
      'jobs', case when jsonb_typeof(pr->'jobs') = 'array' then coalesce((select jsonb_agg(j) from (select j from jsonb_array_elements_text(pr->'jobs') j where j ~ '^[a-z]{2,8}$' limit 10) z), '[]'::jsonb) else '[]'::jsonb end,
      'items', case when jsonb_typeof(pr->'items') = 'array' then coalesce((select jsonb_agg(x.o) from (
        select (select jsonb_object_agg(f.key, f.value) from jsonb_each(i.v) f where f.key in ('t','x','y','z','r','u') and (f.key = 't' or f.value::text ~ '^-?[0-9]{1,3}$')) o
        from jsonb_array_elements(pr->'items') with ordinality i(v, n) where jsonb_typeof(i.v) = 'object' and i.v->>'t' ~ '^@?[A-Za-z0-9_]{1,16}$' order by i.n limit 400) x), '[]'::jsonb) else '[]'::jsonb end) end);
end $$;

create or replace function public.bk_event(q jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me text; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex'); t date := public.ev_hari(); e int; m date; z date; b text := coalesce(q->>'buat', ''); n int; v numeric; r public.ev_main; duit int := 0; k text; o jsonb; baru boolean := false; w date; pk int; hp int; kena numeric;
begin
  select x.id into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and not x.sekat;
  if me is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  select j.no, j.mula, j.tamat into e, m, z from public.ev_jadual(t) j;
  if b <> 'tengok' then
    insert into public.pemain_cubaan as kc values ('event:' || me, 1, now() + interval '10 minutes')
      on conflict (kunci) do update set bil = case when kc.tamat < now() then 1 else kc.bil + 1 end, tamat = case when kc.tamat < now() then excluded.tamat else kc.tamat end returning bil into n;
    if n > 80 then return '{"ok":false,"ralat":"banyak"}'; end if;
  end if;

  if b = 'lawat' then
    if e = 8 and exists (select 1 from public.ev_main x where x.mula = m and x.id = q->>'siapa') then return public.profil_json(q->>'siapa'); end if;
    return '{"ok":false,"ralat":"tiada"}';
  elsif b = 'ambil' then
    if coalesce(q->>'mula','') !~ '^\d{4}-\d\d-\d\d$' then return '{"ok":false,"ralat":"permintaan"}'; end if;
    w := (q->>'mula')::date; select * into r from public.ev_main x where x.mula = w and x.id = me for update;
    if r.id is null or r.ambil is not null then return '{"ok":false,"ralat":"dah"}'; end if;
    if (select j.tamat from public.ev_jadual(w) j) >= t or w < t - 30 then return '{"ok":false,"ralat":"tutup"}'; end if;
    select j.no into n from public.ev_jadual(w) j; update public.ev_main x set ambil = now() where x.mula = w and x.id = me;
    return (select jsonb_build_object('ok', true, 'duit', case when n in (3, 8) and p.nilai = 0 then 1000 else public.ev_hadiah(w, n, p.tempat) end, 'tempat', p.tempat, 'lantai', n = 8 and p.tempat <= 3 and p.nilai > 0, 'raja', n = 10 and p.tempat = 1, 'super', n = 6 and coalesce((r.data->>'m')::int, 0) > 0 and (select coalesce(sum(x.nilai), 0) from public.ev_main x where x.mula = w) >= public.ev_nyawa(w)) from public.ev_papan(w, n) p where p.id = me);
  elsif b in ('hantar', 'undi') then
    if e is null or q->>'no' is distinct from e::text then return '{"ok":false,"ralat":"tutup"}'; end if;
    if b = 'undi' then
      if e <> 8 or q->>'siapa' = me or not exists (select 1 from public.ev_main x where x.mula = m and x.id = q->>'siapa') then return '{"ok":false,"ralat":"permintaan"}'; end if;
      perform 1 from public.pemain x where x.id = me for update;
      delete from public.ev_undi u where u.mula = m and u.dari = me and u.untuk = q->>'siapa'; get diagnostics n = row_count;
      if n = 0 then
        if (select count(*) from public.ev_undi u where u.mula = m and u.dari = me) >= 3 then return '{"ok":false,"ralat":"penuh"}'; end if;
        insert into public.ev_undi values (m, me, q->>'siapa');
      end if;
    else
      if coalesce(q->>'nilai','') !~ '^\d{1,6}(\.\d{1,3})?$' then return '{"ok":false,"ralat":"permintaan"}'; end if;
      v := (q->>'nilai')::numeric; k := coalesce(q->>'k', '');
      if not (case e when 1 then v between 9 and 90 when 2 then v between 1 and 300000 when 3 then v between 0 and 900 when 4 then v between 8 and 99 when 5 then v between 40 and 3000 and k = 'semut' when 6 then v = 3 or (v between 10 and 15 and v = floor(v))
        when 7 then k ~ '^(n[0-4]|BK-[A-Z0-9]{4,10})$' when 8 then true when 9 then v between 18 and 200 else (k = 'drag' and v between 8 and 99) or (k = 'drift' and v between 1 and 150000) or (k = 'gunung' and v between 30 and 9999) end) then return '{"ok":false,"ralat":"permintaan"}'; end if;
      if e = 7 and k like 'BK-%' and not exists (select 1 from public.kawan c where c.terima and ((c.dari = me and c.ke = k) or (c.dari = k and c.ke = me))) then return '{"ok":false,"ralat":"permintaan"}'; end if;
      insert into public.ev_main (mula, id, nilai) values (m, me, case when e in (3, 6, 7, 8, 10) then 0 else v end) on conflict do nothing; get diagnostics n = row_count; baru := n = 1;
      select * into r from public.ev_main x where x.mula = m and x.id = me for update; o := r.data;
      if e in (3, 4) and r.cubaan > 0 then return '{"ok":false,"ralat":"dah"}'; end if;
      if e in (1, 5) then r.nilai := least(r.nilai, v);
      elsif e = 2 then r.nilai := greatest(r.nilai, v);
      elsif e in (3, 4) then r.nilai := v;
        if e = 4 then select min(x.drag) into v from public.papan x join public.pemain p on p.id = x.id where not p.sekat; duit := case when r.nilai <= v then 15000 when r.nilai <= v + .3 then 8000 when r.nilai <= v + 1 then 4000 else 1500 end; end if;
      elsif e = 6 then if r.cubaan >= 10 then return '{"ok":false,"ralat":"dah"}'; end if;
        insert into public.ev_boss (mula, hp) values (m, public.ev_nyawa(m)) on conflict do nothing;
        select b.hp into hp from public.ev_boss b where b.mula = m for update; -- satu pukulan pada satu masa
        select coalesce(sum(x.nilai), 0) into kena from public.ev_main x where x.mula = m;
        if kena >= hp then return '{"ok":false,"ralat":"tumbang"}'; end if;
        duit := case when v >= 10 then 500 else 100 end; pk := v; if hp - kena <= hp * .25 then pk := pk * 2; end if; -- fasa 3: serangan x2
        r.nilai := r.nilai + pk; o := o || jsonb_build_object('m', coalesce((o->>'m')::int, 0) + case when v >= 10 then 1 else 0 end);
        if kena + pk >= hp then update public.ev_boss b set akhir = me where b.mula = m; duit := duit + 5000;
        elsif hp - kena > hp * .25 and hp - kena - pk <= hp * .25 then
          begin perform public.notis_kirim('bossnazak', 'KrazyMen nak tumbang!', 'Nyawa tinggal 25%. Serangan sekarang x2, masuk habiskan dia!'); exception when others then null; end; end if;
      elsif e = 7 then
        if o ? k then return '{"ok":false,"ralat":"dah"}'; end if;
        if k like 'BK-%' and (select count(*) from jsonb_object_keys(o) c where c like 'BK-%') >= 5 then return '{"ok":false,"ralat":"penuh"}'; end if;
        o := o || jsonb_build_object(k, 1); r.nilai := r.nilai + 1; duit := 1500; if k like 'n%' and o ?& array['n0','n1','n2','n3','n4'] then duit := duit + 10000; end if;
      elsif e = 9 then r.nilai := least(r.nilai, v); if q->'menang' = 'true'::jsonb and coalesce((o->>'m')::int, 0) < 5 then o := o || jsonb_build_object('m', coalesce((o->>'m')::int, 0) + 1); duit := 5000; end if;
      elsif e = 10 then if o->>k is null or (k = 'drift' and v > (o->>k)::numeric) or (k <> 'drift' and v < (o->>k)::numeric) then o := o || jsonb_build_object(k, v); end if;
      end if;
      update public.ev_main x set nilai = r.nilai, data = o, cubaan = x.cubaan + 1, masa = now() where x.mula = m and x.id = me;
    end if;
  elsif b <> 'tengok' then return '{"ok":false,"ralat":"permintaan"}';
  end if;

  select * into r from public.ev_main x where x.mula = m and x.id = me;
  return jsonb_build_object('ok', true, 'kini', floor(extract(epoch from now()) * 1000), 'hari', t, 'no', e, 'mula', m, 'tamat', z, 'duit', duit, 'pukul', pk, 'baru', baru,
    'saya', case when r.id is not null then jsonb_build_object('nilai', r.nilai, 'data', r.data, 'cubaan', r.cubaan, 'tempat', (select p.tempat from public.ev_papan(m, e) p where p.id = me), 'mata', (select p.nilai from public.ev_papan(m, e) p where p.id = me)) end,
    'atas', coalesce((select jsonb_agg(jsonb_build_object('no', y.tempat, 'nama', y.username, 'nilai', y.nilai, 'saya', y.id = me) order by y.tempat, y.username) from (select p.*, x.username from public.ev_papan(m, e) p join public.pemain x on x.id = p.id order by p.tempat, x.username limit 10) y), '[]'::jsonb),
    'n', (select count(*) from public.ev_main x where x.mula = m),
    'hantu', case when e = 4 then (select jsonb_build_object('nama', g.username, 'best', g.run->'best', 'tr', g.run->'tr', 'car', g.run->'car') from (
      select p.username, x.drag, (case when left(s.progress, 1) = '{' then s.progress::jsonb else '{}'::jsonb end)->'run' run from public.papan x join public.pemain p on p.id = x.id join public.pemain_rahsia s on s.id = x.id
      where x.drag is not null and not p.sekat order by x.drag limit 5) g where jsonb_typeof(g.run->'tr') = 'array' order by g.drag limit 1) end,
    'boss', case when e = 6 then (select jsonb_build_object('hp', public.ev_nyawa(m), 'kena', coalesce(sum(x.nilai), 0), 'akhir', (select p.username from public.ev_boss b join public.pemain p on p.id = b.akhir where b.mula = m)) from public.ev_main x where x.mula = m) end,
    'peserta', case when e = 8 then coalesce((select jsonb_agg(jsonb_build_object('id', y.id, 'nama', y.username, 'undi', y.nilai, 'saya', y.id = me, 'pilih', exists (select 1 from public.ev_undi u where u.mula = m and u.dari = me and u.untuk = y.id)) order by md5(y.id || me)) from (select p.*, x.username from public.ev_papan(m, e) p join public.pemain x on x.id = p.id limit 60) y), '[]'::jsonb) end,
    'raja', (select jsonb_build_object('id', p.id, 'nama', x.username) from (select distinct on (1) j.mula from public.ev_main a cross join lateral public.ev_jadual(a.mula) j where j.no = 10 and j.tamat < t order by 1 desc limit 1) d cross join lateral public.ev_papan(d.mula, 10) p join public.pemain x on x.id = p.id where p.tempat = 1 and p.nilai > 0 order by x.username limit 1),
    'hadiah', coalesce((select jsonb_agg(jsonb_build_object('mula', a.mula, 'no', j.no) order by a.mula) from public.ev_main a cross join lateral public.ev_jadual(a.mula) j where a.id = me and a.ambil is null and j.tamat < t and a.mula >= t - 30 and j.no not in (4, 7)), '[]'::jsonb));
end $$;

create or replace function public.bk_profil(q jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me text; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
begin
  select x.id into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and not x.sekat;
  if me is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  if not exists (select 1 from public.kawan k where k.terima and ((k.dari = me and k.ke = q->>'siapa') or (k.dari = q->>'siapa' and k.ke = me))) then return '{"ok":false,"ralat":"tiada"}'; end if;
  return public.profil_json(q->>'siapa');
end $$;
revoke all on function public.ev_hari(), public.ev_jadual(date), public.ev_papan(date, int), public.ev_hadiah(date, int, bigint), public.profil_json(text), public.bk_event(jsonb), public.bk_profil(jsonb) from public, anon, authenticated;
grant execute on function public.bk_event(jsonb), public.bk_profil(jsonb) to anon;
