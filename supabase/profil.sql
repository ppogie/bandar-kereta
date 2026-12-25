-- Tengok kereta dan lawat garaj kawan: hanya kawan yang dah diterima. Duit dan progress lain tidak dihantar.
create or replace function public.bk_profil(q jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me text; t public.pemain; pr jsonb; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
begin
  select x.id into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token) and not x.sekat;
  if me is null then return '{"ok":false,"ralat":"sesi"}'; end if;
  select x.* into t from public.pemain x join public.kawan k on (k.dari = me and k.ke = x.id) or (k.dari = x.id and k.ke = me) where x.id = q->>'siapa' and k.terima and not x.sekat;
  if t.id is null then return '{"ok":false,"ralat":"tiada"}'; end if;
  select case when left(s.progress, 1) = '{' then s.progress::jsonb end into pr from public.pemain_rahsia s where s.id = t.id;
  return jsonb_build_object('ok', true, 'id', t.id, 'nama', t.username, 'utama', left(coalesce(pr->>'cur', ''), 16), 'drag', t.drag_terbaik,
    'kereta', case when jsonb_typeof(pr->'cars') = 'object' then coalesce((select jsonb_agg(jsonb_build_object('jenis', c.key, 'rupa', c.r)) from (
      select e.key, (select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb) from (select * from jsonb_each(e.value) limit 60) f where f.key ~ '^[a-z]{2,6}$' and f.value::text ~ '^[0-9]{1,2}$') r
      from jsonb_each(pr->'cars') e where e.key ~ '^[a-z0-9]{2,16}$' and jsonb_typeof(e.value) = 'object' limit 40) c), '[]'::jsonb) else '[]'::jsonb end,
    -- rupa garaj: saiz, tingkat 2, pengecas, lantai, jenis kerja dan susunan barang
    'garaj', case when pr is null then null else jsonb_build_object(
      'size', case when pr->>'size' ~ '^[0-9]$' then (pr->>'size')::int else 1 end, 'sr', pr->'sr' = 'true'::jsonb, 'v', case when pr->>'v' ~ '^[0-9]$' then (pr->>'v')::int else 0 end,
      'chg', case when pr->>'chg' ~ '^[0-9]$' then (pr->>'chg')::int else 0 end, 'cuci', coalesce(pr->'upg'->>'cuci', '0') ~ '^[1-9]$',
      'lt', (select jsonb_agg(case when pr->'lt'->a.k->>b.i ~ '^[0-9]{1,2}$' then (pr->'lt'->a.k->>b.i)::int else 0 end order by a.k, b.i) from (values ('g'), ('u')) a(k), (values (0), (1)) b(i)),
      'jobs', case when jsonb_typeof(pr->'jobs') = 'array' then coalesce((select jsonb_agg(j) from (select j from jsonb_array_elements_text(pr->'jobs') j where j ~ '^[a-z]{2,8}$' limit 10) z), '[]'::jsonb) else '[]'::jsonb end,
      'items', case when jsonb_typeof(pr->'items') = 'array' then coalesce((select jsonb_agg(x.o) from (
        select (select jsonb_object_agg(f.key, f.value) from jsonb_each(i.v) f where f.key in ('t','x','y','z','r','u') and (f.key = 't' or f.value::text ~ '^-?[0-9]{1,3}$')) o
        from jsonb_array_elements(pr->'items') with ordinality i(v, n) where jsonb_typeof(i.v) = 'object' and i.v->>'t' ~ '^@?[A-Za-z0-9_]{1,16}$' order by i.n limit 400) x), '[]'::jsonb) else '[]'::jsonb end) end);
end $$;
revoke all on function public.bk_profil(jsonb) from public, anon, authenticated;
grant execute on function public.bk_profil(jsonb) to anon;
