-- Pusat Kereta: jual beli antara kawan dan global. Kereta dan duit dipindahkan di pelayan dalam satu transaksi.
create table if not exists public.pasar (
  no bigint generated always as identity primary key,
  penjual text not null references public.pemain(id) on delete cascade,
  jenis text not null, kereta jsonb not null, harga int not null check (harga between 100 and 500000),
  kawan boolean not null default false, status text not null default 'jual' check (status in ('jual','laku')),
  pembeli text, masa timestamptz not null default now(), laku timestamptz
);
create index if not exists pasar_jual on public.pasar (masa desc) where status = 'jual';
create index if not exists pasar_penjual on public.pasar (penjual);
alter table public.pasar enable row level security;
revoke all on public.pasar from public, anon, authenticated;

create or replace function public.bk_pasar(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me public.pemain; s public.pemain_rahsia; r public.pasar; p jsonb; c jsonb; j jsonb; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
  buat text := coalesce(q->>'buat', ''); jn text := coalesce(q->>'jenis', ''); hg numeric; dt numeric; n int; tambah bigint := 0; ubah boolean := false;
begin
  select x.* into me from public.pemain x join public.pemain_rahsia z on z.id = x.id where x.id = q->>'id' and h = any (z.token);
  if me.id is null or me.sekat then return '{"ok":false,"ralat":"sesi"}'; end if;

  if buat in ('jual','batal','beli','ambil') then
    insert into public.pemain_cubaan as k values ('pasar:' || me.id, 1, now() + interval '10 minutes')
      on conflict (kunci) do update set bil = case when k.tamat < now() then 1 else k.bil + 1 end, tamat = case when k.tamat < now() then excluded.tamat else k.tamat end returning bil into n;
    if n > 60 then return '{"ok":false,"ralat":"banyak"}'; end if;
    -- iklan dikunci dahulu, kemudian simpanan sendiri: urutan sama untuk semua supaya tiada kebuntuan
    if buat in ('batal','beli') then
      if coalesce(q->>'no','') !~ '^[0-9]{1,15}$' then return '{"ok":false,"ralat":"permintaan"}'; end if;
      select * into r from public.pasar x where x.no = (q->>'no')::bigint for update;
      if r.no is null or r.status <> 'jual' then return '{"ok":false,"ralat":"habis"}'; end if;
    end if;
    select * into s from public.pemain_rahsia x where x.id = me.id for update;
    if q->>'versi' is distinct from s.versi::text or left(s.progress, 1) <> '{' then return jsonb_build_object('ok', false, 'ralat', 'lama', 'versi', s.versi, 'progress', s.progress); end if;
    p := s.progress::jsonb; j := p->'cars'; dt := case when jsonb_typeof(p->'cash') = 'number' then (p->>'cash')::numeric else 0 end;
    if jsonb_typeof(j) is distinct from 'object' then return '{"ok":false,"ralat":"permintaan"}'; end if;

    if buat = 'jual' then
      if me.minit < 3 then return '{"ok":false,"ralat":"baru"}'; end if;
      if coalesce(q->>'harga','') !~ '^[0-9]{3,6}$' then return '{"ok":false,"ralat":"harga"}'; end if;
      hg := (q->>'harga')::int; if hg < 100 or hg > 500000 then return '{"ok":false,"ralat":"harga"}'; end if;
      if jn !~ '^[a-z0-9]{2,16}$' or jsonb_typeof(j->jn) is distinct from 'object' then return '{"ok":false,"ralat":"tiada"}'; end if;
      if jn in ('mawar','taring','senja','taufan','comel') or (jn = 'kubik' and me.admin) then return '{"ok":false,"ralat":"larang"}'; end if;
      if p->>'cur' = jn or (select count(*) from jsonb_object_keys(j)) < 2 then return '{"ok":false,"ralat":"utama"}'; end if;
      if (select count(*) from public.pasar x where x.penjual = me.id and x.status = 'jual') >= 3 then return '{"ok":false,"ralat":"penuh"}'; end if;
      select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb) into c from (select * from jsonb_each(j->jn) limit 60) f where f.key ~ '^[a-z]{2,6}$' and f.value::text ~ '^[0-9]{1,2}$';
      insert into public.pasar (penjual, jenis, kereta, harga, kawan) values (me.id, jn, c, hg, coalesce(q->'kawan' = 'true'::jsonb, false)) returning * into r;
      p := p #- array['cars', jn]; ubah := true;
    elsif buat = 'batal' then
      if r.penjual <> me.id then return '{"ok":false,"ralat":"permintaan"}'; end if;
      if j ? r.jenis then return '{"ok":false,"ralat":"ada"}'; end if;
      p := jsonb_set(p, array['cars', r.jenis], r.kereta); delete from public.pasar x where x.no = r.no; ubah := true;
    elsif buat = 'beli' then
      if r.penjual = me.id then return '{"ok":false,"ralat":"sendiri"}'; end if;
      if (select x.sekat from public.pemain x where x.id = r.penjual) then return '{"ok":false,"ralat":"habis"}'; end if;
      if r.kawan and not exists (select 1 from public.kawan k where k.terima and ((k.dari = me.id and k.ke = r.penjual) or (k.dari = r.penjual and k.ke = me.id))) then return '{"ok":false,"ralat":"habis"}'; end if;
      if q->>'harga' is distinct from r.harga::text then return '{"ok":false,"ralat":"harga"}'; end if;
      if j ? r.jenis then return '{"ok":false,"ralat":"ada"}'; end if;
      if dt < r.harga then return '{"ok":false,"ralat":"duit"}'; end if;
      p := jsonb_set(jsonb_set(p, array['cars', r.jenis], r.kereta), array['cash'], to_jsonb(dt - r.harga));
      update public.pasar x set status = 'laku', pembeli = me.id, laku = now() where x.no = r.no; ubah := true;
    elsif buat = 'ambil' then
      with d as (delete from public.pasar x where x.penjual = me.id and x.status = 'laku' returning x.harga) select coalesce(sum(d.harga), 0) into tambah from d;
      if tambah = 0 then return '{"ok":false,"ralat":"tiada"}'; end if;
      p := jsonb_set(p, array['cash'], to_jsonb(dt + tambah)); ubah := true;
    end if;
    if ubah then update public.pemain_rahsia x set versi = x.versi + 1, progress = p::text where x.id = me.id returning * into s; end if;
  elsif buat <> 'tengok' then return '{"ok":false,"ralat":"permintaan"}';
  end if;

  return jsonb_build_object('ok', true, 'versi', case when ubah then s.versi end, 'tambah', tambah,
    'item', case when buat in ('jual','batal','beli') then jsonb_build_object('no', r.no, 'jenis', r.jenis, 'kereta', r.kereta, 'harga', r.harga) end,
    'global', coalesce((select jsonb_agg(to_jsonb(z) order by z.masa desc) from (select x.no, x.jenis, x.kereta, x.harga, x.masa, y.username nama from public.pasar x join public.pemain y on y.id = x.penjual
      where x.status = 'jual' and not x.kawan and x.penjual <> me.id and not y.sekat order by x.masa desc limit 60) z), '[]'::jsonb),
    'kawan', coalesce((select jsonb_agg(to_jsonb(z) order by z.masa desc) from (select x.no, x.jenis, x.kereta, x.harga, x.masa, y.username nama from public.pasar x join public.pemain y on y.id = x.penjual
      join public.kawan k on k.terima and ((k.dari = me.id and k.ke = y.id) or (k.dari = y.id and k.ke = me.id)) where x.status = 'jual' and not y.sekat order by x.masa desc limit 60) z), '[]'::jsonb),
    'milik', coalesce((select jsonb_agg(to_jsonb(z) order by z.no desc) from (select x.no, x.jenis, x.kereta, x.harga, x.kawan, x.status, y.username nama from public.pasar x left join public.pemain y on y.id = x.pembeli where x.penjual = me.id limit 60) z), '[]'::jsonb));
end $$;
revoke all on function public.bk_pasar(jsonb) from public, anon, authenticated;
grant execute on function public.bk_pasar(jsonb) to anon;
