-- Fase 2: llave pública y respaldo cifrado de la llave maestra.
-- El servidor nunca recibe la frase ni la llave sin envolver.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('ella', 'pareja')),
  public_key text not null check (length(public_key) = 43),
  updated_at timestamptz not null default now()
);

create table public.user_keys (
  user_id uuid primary key references auth.users (id) on delete cascade,
  wrapped_key text not null check (length(wrapped_key) <= 256),
  kdf jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.user_keys enable row level security;

-- Nada para anónimos, y nadie borra desde la app (eso hará la función de borrar cuenta).
revoke all on public.profiles, public.user_keys from anon, authenticated;
grant select, insert, update on public.profiles, public.user_keys to authenticated;

create policy "profiles: leer el propio" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: crear el propio" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles: cambiar el propio" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "user_keys: leer el propio" on public.user_keys
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "user_keys: crear el propio" on public.user_keys
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "user_keys: cambiar el propio" on public.user_keys
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Guarda respaldo y llave pública en una sola transacción. Con p_replace en false
-- falla si ya hay un respaldo. Con p_replace en true solo reemplaza si la llave
-- pública de la cuenta sigue siendo p_expected_public_key.
create function public.save_key_material(
  p_wrapped_key text,
  p_kdf jsonb,
  p_public_key text,
  p_role text,
  p_replace boolean,
  p_expected_public_key text
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_key text;
begin
  if p_replace then
    select public_key into current_key
      from public.profiles where id = auth.uid() for update;
    if current_key is distinct from p_expected_public_key then
      raise exception 'las llaves cambiaron en otro teléfono'
        using errcode = 'serialization_failure';
    end if;

    insert into public.user_keys (user_id, wrapped_key, kdf)
    values (auth.uid(), p_wrapped_key, p_kdf)
    on conflict (user_id) do update
      set wrapped_key = excluded.wrapped_key, kdf = excluded.kdf, updated_at = now();
  else
    insert into public.user_keys (user_id, wrapped_key, kdf)
    values (auth.uid(), p_wrapped_key, p_kdf);
  end if;

  insert into public.profiles (id, role, public_key)
  values (auth.uid(), p_role, p_public_key)
  on conflict (id) do update
    set public_key = excluded.public_key, updated_at = now();
end;
$$;

revoke execute on function public.save_key_material(text, jsonb, text, text, boolean, text)
  from public, anon;
grant execute on function public.save_key_material(text, jsonb, text, text, boolean, text)
  to authenticated;
