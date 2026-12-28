-- Drag Malam: 8 malam hingga 12 tengah malam waktu Malaysia. Hadiah sekali semalam bagi setiap pemain.
create table if not exists public.malam (
  id text not null references public.pemain(id) on delete cascade, tarikh date not null, masa timestamptz not null default now(), primary key (id, tarikh)
);
alter table public.malam enable row level security;
revoke all on public.malam from public, anon, authenticated;

-- bk_malam versi terkini ada dalam gerhana.sql
create or replace function public.bk_malam(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me text; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex'); kl timestamp := now() at time zone 'Asia/Kuala_Lumpur'; t date; n int;
begin
  select x.id into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and not x.sekat;
  if me is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  -- lumba yang bermula sebelum 12 diberi 10 minit untuk habis
  t := case when extract(hour from kl) >= 20 then kl::date when extract(hour from kl) = 0 and extract(minute from kl) < 10 then kl::date - 1 end;
  if q->>'buat' = 'menang' then
    if t is null then return '{"ok":false,"ralat":"tutup"}'; end if;
    insert into public.malam (id, tarikh) values (me, t) on conflict do nothing; get diagnostics n = row_count;
    if n = 0 then return '{"ok":false,"ralat":"dah"}'; end if;
  elsif q->>'buat' is distinct from 'tengok' then return '{"ok":false,"ralat":"permintaan"}'; end if;
  return jsonb_build_object('ok', true, 'kini', floor(extract(epoch from now()) * 1000), 'dah', exists (select 1 from public.malam x where x.id = me and x.tarikh = coalesce(t, kl::date)));
end $$;
revoke all on function public.bk_malam(jsonb) from public, anon, authenticated;
grant execute on function public.bk_malam(jsonb) to anon;
