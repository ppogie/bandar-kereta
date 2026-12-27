-- Tetapan Drag Malam yang admin ubah dari dalam game
create table if not exists public.tetapan (satu boolean primary key default true check (satu), isi jsonb not null, masa timestamptz not null default now());
alter table public.tetapan enable row level security;
revoke all on public.tetapan from public, anon, authenticated;

create or replace function public.gerhana_info(me text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'raja', (select coalesce(jsonb_agg(z.username order by z.no), '[]') from (select g.no, p.username from public.gerhana_log g join public.pemain p on p.id = g.id where not p.sekat order by g.no limit 20) z),
    'set', (select t.isi from public.tetapan t),
    'baru', (select jsonb_build_object('no', g.no, 'nama', p.username) from public.gerhana_log g join public.pemain p on p.id = g.id where g.masa > now() - interval '10 minutes' and g.id <> me and not p.sekat order by g.no desc limit 1)) $$;
revoke all on function public.gerhana_info(text) from public, anon, authenticated;

create or replace function public.gerhana_catat() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- mesti dah menang Drag Malam semasa tempoh PRO. Ralat di sini tidak boleh menghalang simpanan
  if new.progress ~ '"gerhana": ?\{' and coalesce(old.progress, '') !~ '"gerhana": ?\{'
    and exists (select 1 from public.malam m where m.id = new.id and m.tarikh >= date '2026-12-27') then
    insert into public.gerhana_log (id) values (new.id) on conflict (id) do nothing;
  end if;
  return null;
exception when others then return null;
end $$;
create or replace function public.bk_admin(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.pemain; k public.pemain; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex'); np text; b bytea;
begin
  select x.* into p from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token);
  if p.id is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  if p.sekat or not p.admin then return '{"ok":true,"admin":false}'; end if;
  if q->>'buat' = 'senarai' then
    return jsonb_build_object('ok', true, 'admin', true, 'jumlah', (select count(*) from public.pemain),
      'hari', (select count(*) from public.pemain x where x.akhir_main >= date_trunc('day', now() at time zone 'Asia/Kuala_Lumpur') at time zone 'Asia/Kuala_Lumpur'),
      'pemain', coalesce((select jsonb_agg(to_jsonb(t)) from (select x.id, x.username, x.bil_main, x.minit, x.duit, x.kereta_utama, x.peranti, x.akhir_main, x.sekat, x.admin from public.pemain x order by x.akhir_main desc limit 100) t), '[]'::jsonb));
  end if;
  if q->>'buat' = 'sekat' then
    select * into k from public.pemain x where x.id = q->>'siapa' for update;
    if k.id is null or k.admin then return '{"ok":false,"ralat":"permintaan"}'; end if;
    update public.pemain x set sekat = coalesce(q->'nilai' = 'true'::jsonb, false) where x.id = k.id;
    insert into public.pemain_log (id, username, tindakan, peranti) values (k.id, k.username, case when q->'nilai' = 'true'::jsonb then 'Disekat admin' else 'Dibuka admin' end, 'Admin');
  end if;
  if q->>'buat' = 'reset' then
    select * into k from public.pemain x where x.id = q->>'siapa' for update;
    if k.id is null or k.admin then return '{"ok":false,"ralat":"permintaan"}'; end if;
    b := extensions.gen_random_bytes(3);
    np := lpad(((get_byte(b, 0)::int * 65536 + get_byte(b, 1)::int * 256 + get_byte(b, 2)::int) % 1000000)::text, 6, '0');
    update public.pemain_rahsia x set pin = extensions.crypt(np, extensions.gen_salt('bf', 8)), token = '{}' where x.id = k.id;
    insert into public.pemain_log (id, username, tindakan, peranti) values (k.id, k.username, 'PIN diset semula admin', 'Admin');
    return jsonb_build_object('ok', true, 'admin', true, 'pin', np);
  end if;
  -- tetapan Drag Malam: hanya nilai yang munasabah diterima
  if q->>'buat' = 'tetap' then
    if jsonb_typeof(q->'isi') is distinct from 'object' or coalesce(q->'isi'->>'pro','') !~ '^20[0-9]{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
      or coalesce(q->'isi'->>'kereta','') !~ '^[a-z]{0,16}$' or coalesce(q->'isi'->>'nama','') !~ '^[A-Za-z0-9 ]{0,24}$'
      or coalesce(q->'isi'->>'duit','') !~ '^[0-9]{4,6}$' or coalesce(q->'isi'->>'laju','') !~ '^-?[0-9](\.[0-9]{1,2})?$' or coalesce(q->'isi'->>'lajuPro','') !~ '^-?[0-9](\.[0-9]{1,2})?$'
      then return '{"ok":false,"ralat":"permintaan"}'; end if;
    insert into public.tetapan (satu, isi) values (true, jsonb_build_object('pro', q->'isi'->>'pro', 'kereta', coalesce(q->'isi'->>'kereta',''), 'nama', coalesce(q->'isi'->>'nama',''), 'duit', (q->'isi'->>'duit')::int, 'laju', (q->'isi'->>'laju')::numeric, 'lajuPro', (q->'isi'->>'lajuPro')::numeric))
      on conflict (satu) do update set isi = excluded.isi, masa = now();
    return jsonb_build_object('ok', true, 'admin', true, 'set', (select t.isi from public.tetapan t));
  end if;
  return '{"ok":true,"admin":true}';
end $$;
revoke all on function public.bk_admin(jsonb) from public, anon, authenticated;
grant execute on function public.bk_admin(jsonb) to anon;

create or replace function public.notis_malam() returns boolean
language sql security definer set search_path = '' as $$
  select public.notis_kirim('malam', 'Drag Malam mula 15 minit lagi!',
    'Kalahkan 5 lawan di Trek Panjang, menang ' || coalesce(nullif((select t.isi->>'nama' from public.tetapan t), ''), (array['Panglima GT', 'Halilintar GT', 'Rancak RS'])[((now() at time zone 'Asia/Kuala_Lumpur')::date - date '1970-01-01') % 3 + 1])
    || ' dan RM' || to_char(coalesce((select (t.isi->>'duit')::int from public.tetapan t), 10000), 'FM999,999') || '. Tutup pukul 12.') $$;
revoke all on function public.notis_malam() from public, anon, authenticated;
