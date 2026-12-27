-- Admin game: ditanda pada akaun (ID), disemak dengan token log masuk.
alter table public.pemain add column if not exists admin boolean not null default false;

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
  return '{"ok":true,"admin":true}';
end $$;
revoke all on function public.bk_admin(jsonb) from public, anon, authenticated;
grant execute on function public.bk_admin(jsonb) to anon;
