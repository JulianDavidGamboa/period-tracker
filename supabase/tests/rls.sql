-- Intenta leer y escribir datos ajenos. Cualquier intento que funcione hace fallar la prueba.
insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a'),
  ('00000000-0000-0000-0000-00000000000b');

create procedure public.expect_error(statement text)
language plpgsql as $$
begin
  execute statement;
  raise exception 'debía fallar: %', statement;
exception
  when insufficient_privilege or unique_violation or not_null_violation
    or serialization_failure then null;
end $$;

create procedure public.expect_rows(statement text, expected bigint)
language plpgsql as $$
declare found bigint;
begin
  execute statement;
  get diagnostics found = row_count;
  if found <> expected then
    raise exception 'filas: % en vez de % en: %', found, expected, statement;
  end if;
end $$;

set role authenticated;

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select public.save_key_material('v1.de-a', '{}', repeat('a', 43), 'ella', false, null);
call public.expect_rows('select * from public.user_keys', 1);
call public.expect_rows('select * from public.profiles', 1);
-- Sin reemplazo no se pisa un respaldo existente.
call public.expect_error(
  $q$select public.save_key_material('v1.otra', '{}', repeat('c', 43), 'ella', false, null)$q$);
call public.expect_rows($q$select * from public.user_keys where wrapped_key = 'v1.de-a'$q$, 1);
select public.save_key_material('v1.de-a2', '{}', repeat('d', 43), 'pareja', true, repeat('a', 43));
call public.expect_rows($q$select * from public.user_keys where wrapped_key = 'v1.de-a2'$q$, 1);
-- Un teléfono con la llave vieja no puede pisar el respaldo más nuevo.
call public.expect_error(
  $q$select public.save_key_material('v1.vieja', '{}', repeat('a', 43), 'ella', true, repeat('a', 43))$q$);
call public.expect_rows($q$select * from public.user_keys where wrapped_key = 'v1.de-a2'$q$, 1);
-- El rol no cambia al renovar las llaves.
call public.expect_rows($q$select * from public.profiles where role = 'ella'$q$, 1);
call public.expect_error('delete from public.user_keys');
call public.expect_error('delete from public.profiles');

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows('select * from public.user_keys', 0);
call public.expect_rows('select * from public.profiles', 0);
call public.expect_rows($q$update public.user_keys set wrapped_key = 'robada'$q$, 0);
call public.expect_rows($q$update public.profiles set public_key = repeat('z', 43)$q$, 0);
call public.expect_error(
  $q$insert into public.user_keys (user_id, wrapped_key, kdf)
     values ('00000000-0000-0000-0000-00000000000a', 'x', '{}')$q$);
call public.expect_error(
  $q$insert into public.profiles (id, role, public_key)
     values ('00000000-0000-0000-0000-00000000000a', 'ella', repeat('z', 43))$q$);
select public.save_key_material('v1.de-b', '{}', repeat('b', 43), 'pareja', true, null);
-- No puede regalar su fila a otra cuenta.
call public.expect_error(
  $q$update public.user_keys set user_id = '00000000-0000-0000-0000-00000000000a'$q$);

-- Registros diarios: solo ella ve y cambia los suyos.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into public.cycle_entries (day_id, payload) values (repeat('d', 43), 'v1.dia-a');
call public.expect_rows('select * from public.cycle_entries', 1);
call public.expect_rows($q$update public.cycle_entries set payload = 'v1.dia-a2'$q$, 1);

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows('select * from public.cycle_entries', 0);
call public.expect_rows($q$update public.cycle_entries set payload = 'robada'$q$, 0);
call public.expect_rows('delete from public.cycle_entries', 0);
call public.expect_error(
  $q$insert into public.cycle_entries (user_id, day_id, payload)
     values ('00000000-0000-0000-0000-00000000000a', repeat('e', 43), 'x')$q$);

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
call public.expect_rows($q$select * from public.cycle_entries where payload = 'v1.dia-a2'$q$, 1);
call public.expect_rows('delete from public.cycle_entries', 1);

set role anon;
set request.jwt.claim.sub = '';
call public.expect_error('select * from public.cycle_entries');
call public.expect_error('select * from public.user_keys');
call public.expect_error('select * from public.profiles');
call public.expect_error(
  $q$select public.save_key_material('x', '{}', repeat('a', 43), 'ella', true, null)$q$);

reset role;
call public.expect_rows($q$select * from public.user_keys where wrapped_key = 'v1.de-a2'$q$, 1);
\echo 'RLS: todo correcto'
