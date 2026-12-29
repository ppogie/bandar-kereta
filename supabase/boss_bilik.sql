-- Boss KrazyMen satu bilik 4 orang: cari pasukan (mod e6), status bilik kawan, dan ayat notis
do $do$ declare f text; n int; begin
  f := pg_get_functiondef('public.bk_cari(jsonb)'::regprocedure);
  if position('''e6''' in f) = 0 then
    n := (length(f) - length(replace(f, '''super'',''bukit'')', ''))) / length('''super'',''bukit'')'); if n <> 2 then raise exception 'cari a %', n; end if;
    f := replace(f, '''super'',''bukit'')', '''super'',''bukit'',''e6'')');
    n := (length(f) - length(replace(f, '(c.mod <> ''super'' or q->>''super'' = ''true'')', ''))); if n = 0 then raise exception 'cari b'; end if;
    f := replace(f, '(c.mod <> ''super'' or q->>''super'' = ''true'')', '(c.mod <> ''super'' or q->>''super'' = ''true'') and (c.mod <> ''e6'' or q->>''e6'' = ''true'')');
    n := position('(md = '''' and c.mod <> ''super'' or c.mod = md)' in f); if n = 0 then raise exception 'cari c'; end if;
    f := replace(f, '(md = '''' and c.mod <> ''super'' or c.mod = md)', '(md = '''' and c.mod not in (''super'', ''e6'') or c.mod = md)');
    execute f;
  end if;
  f := pg_get_functiondef('public.bk_kawan(jsonb)'::regprocedure);
  if position('''e6''' in f) = 0 then
    n := (length(f) - length(replace(f, 'q->>''jenis'' in (''4x4''', ''))) / length('q->>''jenis'' in (''4x4'''); if n <> 1 then raise exception 'kawan %', n; end if;
    execute replace(f, 'q->>''jenis'' in (''4x4''', 'q->>''jenis'' in (''e6'',''4x4''');
  end if;
  if to_regprocedure('public.notis_teks(date)') is null then return; end if;
  f := pg_get_functiondef('public.notis_teks(date)'::regprocedure);
  if position('KrazyMen datang! Semua pemain lawan dia, 10 serangan seorang.' in f) > 0 then
    execute replace(f, 'KrazyMen datang! Semua pemain lawan dia, 10 serangan seorang.', 'Satu bilik, 4 orang lawan KrazyMen di Turun Gunung. 10 serangan seorang.');
  end if;
end $do$;
-- Turun Gunung bukan beta lagi: 4 pemain
do $do$ declare f text := pg_get_functiondef('public.bk_cari(jsonb)'::regprocedure); a text := 'case when bilik = ''bukit'' then 2 else 4 end'; begin
  if position(a in f) > 0 then execute replace(f, a, '4'); end if;
end $do$;
