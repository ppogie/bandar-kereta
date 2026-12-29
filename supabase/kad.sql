-- Kad player daripada papan rekod: pemain yang bukan kawan nampak ringkasan sahaja (satu kereta, tiada susun atur garaj, tiada tala, tiada status online)
create or replace function public.bk_kad(q jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me text; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex'); sid text := q->>'siapa'; sp jsonb; r jsonb; ks jsonb; c jsonb; nampak boolean;
begin
  select x.id, case when left(s.progress, 1) = '{' then s.progress::jsonb end into me, sp from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and not x.sekat;
  if me is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  if not exists (select 1 from public.papan t where t.id = sid and (t.drag is not null or t.drift is not null or t.gunung is not null)) then return '{"ok":false,"ralat":"tiada"}'; end if;
  r := public.profil_json(sid);
  if r->>'ok' <> 'true' then return r; end if;
  -- Matahari rahsia sampai yang melihat masuk Fasa 3
  nampak := coalesce(sp->'cars' ? 'matahari' or (sp->'cars' ? 'gerhana' and case when sp->>'mp2' ~ '^[0-9]$' then (sp->>'mp2')::int else 0 end > 2), false);
  select coalesce(jsonb_agg(e), '[]'::jsonb) into ks from jsonb_array_elements(r->'kereta') e where nampak or e->>'jenis' <> 'matahari';
  select e into c from jsonb_array_elements(ks) e order by (e->>'jenis' = r->>'utama') desc, array_position(array['matahari','gerhana','harimau','jebat'], e->>'jenis') nulls last, e->>'jenis' limit 1;
  return jsonb_build_object('ok', true, 'id', sid, 'nama', r->>'nama', 'utama', case when c->>'jenis' = r->>'utama' then r->>'utama' else '' end, 'drag', r->'drag', 'n', jsonb_array_length(ks),
    'lg', (select count(*) from jsonb_array_elements(ks) e where e->>'jenis' in ('matahari','gerhana','harimau','jebat')),
    'kereta', case when c is null then '[]'::jsonb else jsonb_build_array(jsonb_build_object('jenis', c->'jenis', 'rupa', (select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb) from jsonb_each(c->'rupa') f where f.key = any (array['paint','rim','fin','st','stc','tn','sc','ty','br','rc','ht','cb','sm','kit','sp','bn','rf','ac','ex','fl','gl','hl','hn','sk','bd','kd','fd','ss','bb','mk','ak','pc','enj','tur','wgt','gear','tyr','nos'])))) end,
    'garaj', case when r->'garaj' is null or r->'garaj' = 'null'::jsonb then null else jsonb_build_object('size', r->'garaj'->'size', 'sr', r->'garaj'->'sr') end);
end $$;
revoke all on function public.bk_kad(jsonb) from public, anon, authenticated;
grant execute on function public.bk_kad(jsonb) to anon;

-- papan rekod: hantar id supaya nama boleh ditekan
create or replace function public.bk_papan(q jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me text; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
begin
  select x.id into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and not x.sekat;
  if me is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  return (with r as (
      select 'drag' j, t.id, p.username nama, p.gelar, t.drag nilai, t.drag_k k, rank() over (order by t.drag) no, count(*) over () n from public.papan t join public.pemain p on p.id = t.id where t.drag is not null and not p.sekat
      union all select 'drift', t.id, p.username, p.gelar, t.drift, t.drift_k, rank() over (order by t.drift desc), count(*) over () from public.papan t join public.pemain p on p.id = t.id where t.drift is not null and not p.sekat
      union all select 'gunung', t.id, p.username, p.gelar, t.gunung, t.gunung_k, rank() over (order by t.gunung), count(*) over () from public.papan t join public.pemain p on p.id = t.id where t.gunung is not null and not p.sekat)
    select jsonb_build_object('ok', true, 'papan', coalesce(jsonb_object_agg(g.j, g.o), '{}'::jsonb)) from (
      select r.j, jsonb_build_object('n', max(r.n),
        'atas', (select jsonb_agg(jsonb_build_object('id', z.id, 'no', z.no, 'nama', z.nama, 'nilai', z.nilai, 'k', z.k, 'saya', z.id = me, 'gelar', z.gelar) order by z.no, z.nama) from (select * from r y where y.j = r.j order by y.no, y.nama limit 20) z),
        'saya', (select jsonb_build_object('no', y.no, 'nilai', y.nilai, 'k', y.k) from r y where y.j = r.j and y.id = me)) o
      from r group by r.j) g);
end $$;
revoke all on function public.bk_papan(jsonb) from public, anon, authenticated;
grant execute on function public.bk_papan(jsonb) to anon;
