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
    or serialization_failure or check_violation then null;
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

-- Vinculación. a es ella, b su pareja y c un extraño.
reset role;
insert into auth.users values ('00000000-0000-0000-0000-00000000000c');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select public.save_key_material('v1.de-c', '{}', repeat('c', 43), 'pareja', false, null);
-- Solo ella invita.
call public.expect_error($q$select public.create_pair_invite('LUNA-AAAA')$q$);

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
call public.expect_error($q$select public.create_pair_invite('1')$q$);
select public.create_pair_invite('LUNA-7K3P');
call public.expect_error('select * from public.pair_invites');
call public.expect_error('select * from public.pair_attempts');
call public.expect_error(
  $q$insert into public.couples (ella_id, pareja_id)
     values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000c')$q$);
-- Ella no puede canjear.
call public.expect_rows($q$select 1 where public.redeem_pair_invite('LUNA-7K3P') = 'role'$q$, 1);

-- Cinco fallos bloquean la cuenta, incluso con el código bueno.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select public.redeem_pair_invite('LUNA-ZZZZ') from generate_series(1, 5);
call public.expect_rows($q$select 1 where public.redeem_pair_invite('LUNA-7K3P') = 'limit'$q$, 1);

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows($q$select 1 where public.redeem_pair_invite('LUNA-7K3P') = 'ok'$q$, 1);
call public.expect_rows('select * from public.couples', 1);
call public.expect_rows($q$select * from public.my_couple() where partner_key = repeat('d', 43)$q$, 1);
-- La pareja no ve el perfil ni los registros de ella.
call public.expect_rows('select * from public.profiles', 1);
call public.expect_rows('select * from public.cycle_entries', 0);
-- Ya vinculada, no puede canjear otro.
call public.expect_rows($q$select 1 where public.redeem_pair_invite('LUNA-7K3P') = 'taken'$q$, 1);

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
call public.expect_rows($q$select * from public.my_couple() where partner_key = repeat('b', 43)$q$, 1);
call public.expect_error($q$select public.create_pair_invite('LUNA-9XYZ')$q$);
insert into public.shared_status (couple_id, payload)
  select id, 'v1.estado' from public.couples;
call public.expect_rows($q$update public.shared_status set payload = 'v1.estado2'$q$, 1);

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows($q$select * from public.shared_status where payload = 'v1.estado2'$q$, 1);
call public.expect_rows($q$update public.shared_status set payload = 'falso'$q$, 0);
call public.expect_error('delete from public.shared_status');

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
call public.expect_rows('select * from public.couples', 0);
call public.expect_rows('select * from public.shared_status', 0);
call public.expect_rows('select * from public.my_couple()', 0);
call public.expect_rows('delete from public.couples', 0);

-- Desvincular borra también lo compartido.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows('delete from public.couples', 1);
call public.expect_rows($q$select 1 where public.redeem_pair_invite('LUNA-7K3P') = 'invalid'$q$, 1);
reset role;
call public.expect_rows('select * from public.shared_status', 0);

-- Un código vencido no sirve.
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select public.create_pair_invite('LUNA-EXPR');
reset role;
update public.pair_invites set expires_at = now() - interval '1 second';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows($q$select 1 where public.redeem_pair_invite('LUNA-EXPR') = 'invalid'$q$, 1);

-- Cambiar de llave rompe el vínculo.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select public.create_pair_invite('LUNA-KEYS');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows($q$select 1 where public.redeem_pair_invite('LUNA-KEYS') = 'ok'$q$, 1);
update public.profiles set public_key = repeat('e', 43);
call public.expect_rows('select * from public.couples', 0);

-- Lo que comparte: solo ella lo lee y lo cambia.
reset role;
delete from public.pair_attempts;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select public.create_pair_invite('LUNA-PREF');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows($q$select 1 where public.redeem_pair_invite('LUNA-PREF') = 'ok'$q$, 1);
call public.expect_error(
  $q$insert into public.share_prefs (couple_id, payload) select id, 'x' from public.couples$q$);
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into public.share_prefs (couple_id, payload) select id, 'v1.p' from public.couples;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows('select * from public.share_prefs', 0);
call public.expect_rows('delete from public.couples', 1);

-- Crear un código ajeno no delata que existe, y todo canje cuenta como intento.
reset role;
delete from public.pair_attempts;
insert into auth.users values ('00000000-0000-0000-0000-00000000000d');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
select public.save_key_material('v1.de-d', '{}', repeat('f', 43), 'ella', false, null);
select public.create_pair_invite('LUNA-SAME');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select public.create_pair_invite('LUNA-SAME');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows($q$select 1 where public.redeem_pair_invite('LUNA-SAME') = 'invalid'$q$, 1);
reset role;
call public.expect_rows('select * from public.pair_attempts', 1);

-- Cuidados: los crea él, los califica ella una sola vez.
delete from public.pair_attempts;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select public.create_pair_invite('LUNA-CARE');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows($q$select 1 where public.redeem_pair_invite('LUNA-CARE') = 'ok'$q$, 1);
insert into public.care_acts (couple_id, day, payload)
  select id, '2026-12-14', 'v1.' || n from public.couples, generate_series(1, 3) n;
call public.expect_error($q$insert into public.care_acts (couple_id, day, payload, status, rating)
  select id, '2026-12-14', 'v1.x', 'aceptado', 5 from public.couples$q$);
call public.expect_rows($q$update public.care_acts set status = 'aceptado', rating = 5, rated_day = '2026-12-15'$q$, 0);
-- Un reintento con el mismo id no duplica: la llave primaria lo rechaza.
insert into public.care_acts (id, couple_id, day, payload)
  select '00000000-0000-0000-0000-0000000000c1', id, '2026-12-14', 'v1.id' from public.couples;
call public.expect_error($q$insert into public.care_acts (id, couple_id, day, payload)
  select '00000000-0000-0000-0000-0000000000c1', id, '2026-12-14', 'v1.id' from public.couples$q$);

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
call public.expect_error($q$insert into public.care_acts (couple_id, day, payload)
  select id, '2026-12-14', 'v1.x' from public.couples$q$);
call public.expect_error($q$update public.care_acts set payload = 'falso'$q$);
call public.expect_error($q$update public.care_acts set status = 'aceptado', rated_day = '2026-12-15' where payload = 'v1.1'$q$);
call public.expect_error(
  $q$update public.care_acts set status = 'aceptado', rating = 6, rated_day = '2026-12-15' where payload = 'v1.1'$q$);
-- Sin el día en que califica no hay calificación, y la hora la pone el servidor.
call public.expect_error(
  $q$update public.care_acts set status = 'aceptado', rating = 5 where payload = 'v1.1'$q$);
call public.expect_error(
  $q$update public.care_acts set rated_at = now() where payload = 'v1.1'$q$);
call public.expect_rows(
  $q$update public.care_acts set status = 'aceptado', rating = 5, rated_day = '2026-12-15' where payload = 'v1.1'$q$, 1);
call public.expect_rows(
  $q$update public.care_acts set status = 'aceptado', rating = 4, rated_day = '2026-12-15' where payload = 'v1.2'$q$, 1);
call public.expect_rows(
  $q$update public.care_acts set status = 'rechazado', rated_day = '2026-12-15' where payload = 'v1.3'$q$, 1);
call public.expect_rows($q$update public.care_acts set rating = 1 where payload = 'v1.1'$q$, 0);

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
call public.expect_rows(
  $q$select 1 from public.care_average
      where day = '2026-12-15' and average = 4.5 and accepted = 2 and rated_at is not null$q$, 1);
call public.expect_error('delete from public.care_acts');

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
call public.expect_rows('select * from public.care_acts', 0);
call public.expect_rows('select * from public.care_average', 0);

set role anon;
set request.jwt.claim.sub = '';
call public.expect_error('select * from public.care_acts');
call public.expect_error('select * from public.care_average');
reset role;

set role anon;
set request.jwt.claim.sub = '';
call public.expect_error('select * from public.couples');
call public.expect_error('select * from public.shared_status');
call public.expect_error($q$select public.create_pair_invite('LUNA-AAAA')$q$);
call public.expect_error($q$select public.redeem_pair_invite('LUNA-AAAA')$q$);
call public.expect_error('select * from public.my_couple()');

reset role;
call public.expect_rows($q$select * from public.user_keys where wrapped_key = 'v1.de-a2'$q$, 1);
\echo 'RLS: todo correcto'
