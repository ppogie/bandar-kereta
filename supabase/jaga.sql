-- Penyelenggaraan: satu baris masa mula dan tamat. Semua pemain boleh baca, admin sahaja boleh ubah
create table if not exists public.jaga (satu boolean primary key default true check (satu), mula timestamptz, tamat timestamptz);
alter table public.jaga enable row level security;
revoke all on public.jaga from public, anon, authenticated;
insert into public.jaga (satu) values (true) on conflict do nothing;

-- buang data sementara yang dah luput sahaja. Akaun, kereta, duit, rekod dan log pemain tidak disentuh
create or replace function public.jaga_bersih() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a int; b int; c int;
begin
  delete from public.pemain_cubaan where tamat < now(); get diagnostics a = row_count;
  delete from public.cari where masa < now() - interval '1 day'; get diagnostics b = row_count;
  delete from public.jemputan where masa < now() - interval '1 day'; get diagnostics c = row_count;
  return jsonb_build_object('cubaan', a, 'cari', b, 'jemputan', c);
end $$;
revoke all on function public.jaga_bersih() from public, anon, authenticated;

-- online dan cari: bilangan sahaja, tiada nama, untuk papan 'pemain online' dalam game
create or replace function public.bk_jaga(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare h text; g public.jaga; m int; l int;
begin
  if q->>'buat' in ('set', 'tamat') then
    h := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
    if not exists (select 1 from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and x.admin and not x.sekat) then return '{"ok":false,"ralat":"sesi"}'; end if;
    if q->>'buat' = 'tamat' then update public.jaga set mula = null, tamat = null where satu;
    else
      if coalesce(q->>'lagi','') !~ '^[0-9]{1,4}$' or coalesce(q->>'lama','') !~ '^[0-9]{1,3}$' then return '{"ok":false,"ralat":"permintaan"}'; end if;
      m := least((q->>'lagi')::int, 1440); l := greatest(5, least((q->>'lama')::int, 180));
      update public.jaga set mula = now() + make_interval(mins => m), tamat = now() + make_interval(mins => m + l) where satu;
      perform public.jaga_bersih();
    end if;
  end if;
  select * into g from public.jaga where satu;
  return jsonb_build_object('ok', true, 'kini', floor(extract(epoch from now()) * 1000), 'mula', floor(extract(epoch from g.mula) * 1000), 'tamat', floor(extract(epoch from g.tamat) * 1000),
    'online', (select count(*) from public.pemain_hadir a where a.nampak > now() - interval '70 seconds'),
    'cari', (select count(*) from public.cari c where c.masa > now() - interval '12 seconds' and c.bil < c.maks and c.id is distinct from q->>'id'));
end $$;
revoke all on function public.bk_jaga(jsonb) from public, anon, authenticated;
grant execute on function public.bk_jaga(jsonb) to anon;
