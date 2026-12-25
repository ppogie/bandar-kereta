-- Hadiah kereta khas untuk seorang pemain, dengan nota peribadi. Nota hanya dihantar kepada pemain itu sendiri.
create table if not exists public.hadiah (
  id text not null references public.pemain(id) on delete cascade, jenis text not null check (jenis ~ '^[a-z0-9]{2,16}$'),
  nota text not null default '' check (length(nota) <= 200), masa timestamptz not null default now(), ambil timestamptz, primary key (id, jenis)
);
alter table public.hadiah enable row level security;
revoke all on public.hadiah from public, anon, authenticated;

create or replace function public.bk_hadiah(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me text; r public.hadiah; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
begin
  select x.id into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and not x.sekat;
  if me is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  if q->>'buat' = 'ambil' then update public.hadiah x set ambil = now() where x.id = me and x.ambil is null;
  elsif q->>'buat' is distinct from 'tengok' then return '{"ok":false,"ralat":"permintaan"}'; end if;
  select * into r from public.hadiah x where x.id = me order by x.masa limit 1;
  if r.id is null then return '{"ok":true}'; end if;
  return jsonb_build_object('ok', true, 'jenis', r.jenis, 'nota', r.nota, 'ambil', r.ambil is not null);
end $$;
revoke all on function public.bk_hadiah(jsonb) from public, anon, authenticated;
grant execute on function public.bk_hadiah(jsonb) to anon;
