-- Turun Gunung: benarkan mod 'bukit' dalam carian lawan dan senarai kawan. Bilik bukit 2 orang sahaja
do $do$
declare f text; n text;
begin
  f := pg_get_functiondef('public.bk_cari(jsonb)'::regprocedure);
  if position('''bukit''' in f) = 0 then
    n := replace(f, '''gabung'',''super'')', '''gabung'',''super'',''bukit'')');
    n := replace(n, 'insert into public.cari as c (id, kod, mod, bebas, bil) values (me.id, kd, bilik, md = '''', n)', 'insert into public.cari as c (id, kod, mod, bebas, bil, maks) values (me.id, kd, bilik, md = '''', n, case when bilik = ''bukit'' then 2 else 4 end)');
    n := replace(n, 'bil = excluded.bil, masa = now()', 'bil = excluded.bil, maks = excluded.maks, masa = now()');
    if (length(n) - length(replace(n, '''bukit''', ''))) / 7 <> 3 or position('maks = excluded.maks' in n) = 0 then raise exception 'bk_cari berubah, semak semula'; end if;
    execute n;
  end if;
  f := pg_get_functiondef('public.bk_kawan(jsonb)'::regprocedure);
  if position('''bukit''' in f) = 0 then
    n := replace(f, '''gabung'',''super'')', '''gabung'',''super'',''bukit'')');
    if n = f then raise exception 'bk_kawan berubah, semak semula'; end if;
    execute n;
  end if;
end $do$;
