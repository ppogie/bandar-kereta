-- HUD permata: disalin daripada simpanan pemain supaya bingkai nama nampak dalam Car Meet
alter table public.pemain add column if not exists hud text, add column if not exists gelar boolean not null default false;

create or replace function public.hud_catat() returns trigger
language plpgsql security definer set search_path = '' as $$
declare h text := substring(new.progress from '"hud": ?"(emas|biru|api)"'); g boolean := new.progress ~ '"mp3": ?3[,}]';
begin
  if h is not null and new.progress !~ ('"hud_' || h || '"') then h := null; end if;
  update public.pemain p set hud = h, gelar = g where p.id = new.id and (p.hud, p.gelar) is distinct from (h, g);
  return null;
exception when others then return null;
end $$;
revoke all on function public.hud_catat() from public, anon, authenticated;
drop trigger if exists hud_catat on public.pemain_rahsia;
create trigger hud_catat after update of progress on public.pemain_rahsia for each row execute function public.hud_catat();

create or replace function public.bk_meet(q jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  perlu constant int := 30; hari constant interval := interval '7 days'; had constant int := 3;
  me public.pemain; m public.meet; k public.meet_kereta; h text := encode(extensions.digest(coalesce(q->>'token',''), 'sha256'), 'hex');
  buat text := coalesce(q->>'buat', ''); n int; jum int; buka boolean; tempat int; hadiah int := 0;
begin
  select x.* into me from public.pemain x join public.pemain_rahsia s on s.id = x.id where x.id = q->>'id' and h = any (s.token);
  if me.id is null or me.sekat then return '{"ok":false,"ralat":"sesi"}'; end if;
  select count(*) into jum from public.pemain where not sekat;
  select * into m from public.meet order by no desc limit 1;
  if m.no is null and jum >= perlu then
    insert into public.meet values (1, now(), now() + hari) on conflict do nothing;
    select * into m from public.meet order by no desc limit 1;
  end if;
  buka := m.no is not null and now() < m.tamat;

  if buat in ('masuk','undi') and not buka then return '{"ok":false,"ralat":"tutup"}'; end if;
  if buat = 'masuk' then
    if coalesce(q->>'jenis','') !~ '^[a-z0-9]{2,16}$' or jsonb_typeof(q->'rupa') is distinct from 'array' or length((q->'rupa')::text) > 200
      or exists (select 1 from jsonb_array_elements(q->'rupa') e where e::text !~ '^[0-9]{1,2}$') then return '{"ok":false,"ralat":"permintaan"}'; end if;
    -- tukar kereta: undi lama dibuang, supaya undi sentiasa untuk kereta yang dilihat
    delete from public.meet_kereta x where x.no = m.no and x.id = me.id and (x.jenis, x.rupa) is distinct from (q->>'jenis', q->'rupa');
    insert into public.meet_kereta (no, id, jenis, rupa) values (m.no, me.id, q->>'jenis', q->'rupa') on conflict do nothing;
  elsif buat = 'undi' then
    if me.minit < 3 then return '{"ok":false,"ralat":"baru"}'; end if;
    if q->>'siapa' = me.id then return '{"ok":false,"ralat":"sendiri"}'; end if;
    perform 1 from public.pemain x where x.id = me.id for update; -- satu undian pada satu masa bagi setiap pemain
    if not exists (select 1 from public.meet_kereta x where x.no = m.no and x.id = q->>'siapa') then return '{"ok":false,"ralat":"tiada"}'; end if;
    delete from public.meet_undi x where x.no = m.no and x.dari = me.id and x.untuk = q->>'siapa'; get diagnostics n = row_count;
    if n = 0 then
      if (select count(*) from public.meet_undi x where x.no = m.no and x.dari = me.id) >= had then return '{"ok":false,"ralat":"habis"}'; end if;
      insert into public.meet_undi (no, dari, untuk) values (m.no, me.id, q->>'siapa');
    end if;
  elsif buat = 'ambil' then
    if m.no is null or buka then return '{"ok":false,"ralat":"tutup"}'; end if;
    select * into k from public.meet_kereta x where x.no = m.no and x.id = me.id for update;
    if k.id is null or k.ambil then return '{"ok":false,"ralat":"tiada"}'; end if;
    select r.t into tempat from (select x.id, row_number() over (order by (select count(*) from public.meet_undi u where u.no = x.no and u.untuk = x.id) desc, x.masa, x.id) t
      from public.meet_kereta x join public.pemain p on p.id = x.id where x.no = m.no and not p.sekat) r where r.id = me.id;
    hadiah := case tempat when 1 then m.juara when 2 then 3000 when 3 then 1500 else 200 end;
    update public.meet_kereta x set ambil = true where x.no = m.no and x.id = me.id;
  elsif buat <> 'tengok' then return '{"ok":false,"ralat":"permintaan"}';
  end if;

  return jsonb_build_object('ok', true, 'jumlah', jum, 'perlu', perlu, 'hadiah', hadiah, 'tempat', tempat,
    'meet', case when m.no is null then null else jsonb_build_object('no', m.no, 'tamat', m.tamat, 'buka', buka, 'had', had, 'juara', m.juara) end,
    'ambil', coalesce((select x.ambil from public.meet_kereta x where x.no = m.no and x.id = me.id), false),
    'undi', coalesce((select jsonb_agg(x.untuk) from public.meet_undi x where x.no = m.no and x.dari = me.id), '[]'::jsonb),
    'kereta', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'nama', z.username, 'jenis', z.jenis, 'rupa', z.rupa, 'hud', z.hud, 'gelar', z.gelar, 'hati', z.hati) order by z.hati desc, z.masa, z.id)
      from (select x.id, p.username, p.hud, p.gelar, x.jenis, x.rupa, x.masa, (select count(*) from public.meet_undi u where u.no = x.no and u.untuk = x.id) hati
        from public.meet_kereta x join public.pemain p on p.id = x.id where x.no = m.no and not p.sekat order by hati desc, x.masa limit 200) z), '[]'::jsonb));
end $$;
revoke all on function public.bk_meet(jsonb) from public, anon, authenticated;
grant execute on function public.bk_meet(jsonb) to anon;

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
        'atas', (select jsonb_agg(jsonb_build_object('no', z.no, 'nama', z.nama, 'nilai', z.nilai, 'k', z.k, 'saya', z.id = me, 'gelar', z.gelar) order by z.no, z.nama) from (select * from r y where y.j = r.j order by y.no, y.nama limit 20) z),
        'saya', (select jsonb_build_object('no', y.no, 'nilai', y.nilai, 'k', y.k) from r y where y.j = r.j and y.id = me)) o
      from r group by r.j) g);
end $$;
revoke all on function public.bk_papan(jsonb) from public, anon, authenticated;
grant execute on function public.bk_papan(jsonb) to anon;
