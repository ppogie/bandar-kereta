-- Papan rekod: drag (masa), drift (jumlah markah terbaik setiap trek), 4x4 (masa). Diisi sendiri setiap kali progress disimpan.
create table if not exists public.papan (
  id text primary key references public.pemain(id) on delete cascade,
  drag numeric, drag_k text, drift bigint, drift_k text, gunung numeric, gunung_k text, masa timestamptz not null default now()
);
create index if not exists papan_drag on public.papan (drag) where drag is not null;
create index if not exists papan_drift on public.papan (drift desc) where drift is not null;
create index if not exists papan_gunung on public.papan (gunung) where gunung is not null;
alter table public.papan enable row level security;
revoke all on public.papan from public, anon, authenticated;

create or replace function public.papan_kira() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p jsonb; a numeric; b numeric; c numeric; ak text; bk text; ck text;
begin
  if left(coalesce(new.progress, ''), 1) <> '{' then return new; end if;
  p := new.progress::jsonb;
  if jsonb_typeof(p->'best') = 'number' then a := round((p->>'best')::numeric, 3); end if;
  if a is null or a < 9 or a > 99 then a := null; else ak := p->'run'->'car'->>'type'; end if;
  if jsonb_typeof(p->'dr') = 'object' then
    select sum(least((e.value->>'b')::numeric, 150000)), (array_agg(e.value->>'k' order by (e.value->>'b')::numeric desc))[1] into b, bk
      from jsonb_each(p->'dr') e where e.key ~ '^[0-9]$' and jsonb_typeof(e.value->'b') = 'number' and (e.value->>'b')::numeric > 0;
  end if;
  if jsonb_typeof(p->'cl2'->'t') = 'number' then c := round((p->'cl2'->>'t')::numeric, 1); end if;
  if c is null or c < 30 or c > 9999 then c := null; else ck := p->'cl2'->>'k'; end if;
  insert into public.papan as t (id, drag, drag_k, drift, drift_k, gunung, gunung_k) values (new.id, a, left(ak, 16), b, left(bk, 16), c, left(ck, 16))
    on conflict (id) do update set drag = excluded.drag, drag_k = excluded.drag_k, drift = excluded.drift, drift_k = excluded.drift_k, gunung = excluded.gunung, gunung_k = excluded.gunung_k, masa = now()
    where (t.drag, t.drag_k, t.drift, t.drift_k, t.gunung, t.gunung_k) is distinct from (excluded.drag, excluded.drag_k, excluded.drift, excluded.drift_k, excluded.gunung, excluded.gunung_k);
  return new;
exception when others then return new; -- papan tidak boleh menghalang simpanan pemain
end $$;
revoke all on function public.papan_kira() from public, anon, authenticated;
drop trigger if exists papan_kira on public.pemain_rahsia;
create trigger papan_kira after insert or update of progress on public.pemain_rahsia for each row execute function public.papan_kira();

create or replace function public.bk_papan(q jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me text; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
begin
  select x.id into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and not x.sekat;
  if me is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  return (with r as (
      select 'drag' j, t.id, p.username nama, t.drag nilai, t.drag_k k, rank() over (order by t.drag) no, count(*) over () n from public.papan t join public.pemain p on p.id = t.id where t.drag is not null and not p.sekat
      union all select 'drift', t.id, p.username, t.drift, t.drift_k, rank() over (order by t.drift desc), count(*) over () from public.papan t join public.pemain p on p.id = t.id where t.drift is not null and not p.sekat
      union all select 'gunung', t.id, p.username, t.gunung, t.gunung_k, rank() over (order by t.gunung), count(*) over () from public.papan t join public.pemain p on p.id = t.id where t.gunung is not null and not p.sekat)
    select jsonb_build_object('ok', true, 'papan', coalesce(jsonb_object_agg(g.j, g.o), '{}'::jsonb)) from (
      select r.j, jsonb_build_object('n', max(r.n),
        'atas', (select jsonb_agg(jsonb_build_object('no', z.no, 'nama', z.nama, 'nilai', z.nilai, 'k', z.k, 'saya', z.id = me) order by z.no, z.nama) from (select * from r y where y.j = r.j order by y.no, y.nama limit 20) z),
        'saya', (select jsonb_build_object('no', y.no, 'nilai', y.nilai, 'k', y.k) from r y where y.j = r.j and y.id = me)) o
      from r group by r.j) g);
end $$;
revoke all on function public.bk_papan(jsonb) from public, anon, authenticated;
grant execute on function public.bk_papan(jsonb) to anon;
