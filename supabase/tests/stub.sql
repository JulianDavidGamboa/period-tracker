-- Lo mínimo de Supabase para probar las políticas en un Postgres vacío.
-- Supabase ya trae esta publicación para Realtime.
create publication supabase_realtime;
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable
  as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
-- Supabase da permisos amplios por defecto: la migración tiene que quitarlos.
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
