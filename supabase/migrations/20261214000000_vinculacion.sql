-- Fase 4: vínculo entre ella y su pareja, y lo que ella decide compartir.
-- El servidor ve quién está vinculado con quién; lo compartido llega cifrado.

create table public.couples (
  id uuid primary key default gen_random_uuid(),
  ella_id uuid not null unique references auth.users (id) on delete cascade,
  pareja_id uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (ella_id <> pareja_id)
);

-- Solo las funciones de abajo tocan estas dos tablas.
create table public.pair_invites (
  ella_id uuid primary key references auth.users (id) on delete cascade,
  -- Sin unique: un código repetido no puede delatarse al crearlo.
  code_hash text not null,
  expires_at timestamptz not null
);

create table public.pair_attempts (
  user_id uuid not null references auth.users (id) on delete cascade,
  at timestamptz not null default now()
);

create table public.shared_status (
  couple_id uuid primary key references public.couples (id) on delete cascade,
  payload text not null check (length(payload) <= 4096),
  updated_at timestamptz not null default now()
);

alter table public.couples enable row level security;
alter table public.pair_invites enable row level security;
alter table public.pair_attempts enable row level security;
alter table public.shared_status enable row level security;

revoke all on public.couples, public.pair_invites, public.pair_attempts, public.shared_status
  from anon, authenticated;
-- Cualquiera de los dos puede desvincularse.
grant select, delete on public.couples to authenticated;
grant select, insert, update on public.shared_status to authenticated;

create policy "couples: leer el propio" on public.couples
  for select to authenticated
  using ((select auth.uid()) in (ella_id, pareja_id));
create policy "couples: desvincular" on public.couples
  for delete to authenticated
  using ((select auth.uid()) in (ella_id, pareja_id));

create policy "shared_status: leer los dos" on public.shared_status
  for select to authenticated
  using (exists (
    select 1 from public.couples c
    where c.id = couple_id and (select auth.uid()) in (c.ella_id, c.pareja_id)));
create policy "shared_status: publica ella" on public.shared_status
  for insert to authenticated
  with check (exists (
    select 1 from public.couples c
    where c.id = couple_id and c.ella_id = (select auth.uid())));
create policy "shared_status: actualiza ella" on public.shared_status
  for update to authenticated
  using (exists (
    select 1 from public.couples c
    where c.id = couple_id and c.ella_id = (select auth.uid())))
  with check (exists (
    select 1 from public.couples c
    where c.id = couple_id and c.ella_id = (select auth.uid())));

-- Ella registra el código que generó su teléfono. Reemplaza el anterior.
create function public.create_pair_invite(p_code text)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  expires timestamptz := now() + interval '15 minutes';
begin
  if p_code !~ '^LUNA-[A-HJKMNP-Z2-9]{4}$' or not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'ella'
  ) or exists (select 1 from public.couples where ella_id = auth.uid()) then
    raise exception 'no se puede crear la invitación' using errcode = 'insufficient_privilege';
  end if;

  delete from public.pair_invites where expires_at <= now();
  insert into public.pair_invites (ella_id, code_hash, expires_at)
  values (auth.uid(), encode(sha256(convert_to(p_code, 'UTF8')), 'hex'), expires)
  on conflict (ella_id) do update
    set code_hash = excluded.code_hash, expires_at = excluded.expires_at;
  return expires;
end;
$$;

-- Devuelve el resultado en vez de fallar: un error desharía el conteo de intentos.
create function public.redeem_pair_invite(p_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  inviters uuid[];
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'pareja') then
    return 'role';
  end if;
  -- Sin esto, peticiones simultáneas se saltarían el límite.
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  delete from public.pair_attempts where at <= now() - interval '15 minutes';
  if (select count(*) from public.pair_attempts where user_id = auth.uid()) >= 5 then
    return 'limit';
  end if;
  if exists (select 1 from public.couples where pareja_id = auth.uid()) then
    return 'taken';
  end if;

  -- Cuenta también los aciertos: si no, probar códigos saldría gratis.
  insert into public.pair_attempts (user_id) values (auth.uid());
  select array_agg(ella_id) into inviters from public.pair_invites
    where code_hash = encode(sha256(convert_to(p_code, 'UTF8')), 'hex') and expires_at > now();
  -- Con dos invitaciones iguales no se sabe de quién es: ella genera otra.
  if coalesce(cardinality(inviters), 0) <> 1
    or exists (select 1 from public.couples where ella_id = inviters[1]) then
    return 'invalid';
  end if;

  delete from public.pair_invites where ella_id = inviters[1];
  insert into public.couples (ella_id, pareja_id) values (inviters[1], auth.uid());
  return 'ok';
end;
$$;

-- De la otra persona del vínculo solo sale la llave pública.
create function public.my_couple()
returns table (couple_id uuid, partner_key text)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, p.public_key
  from public.couples c
  join public.profiles p
    on p.id = case when c.ella_id = auth.uid() then c.pareja_id else c.ella_id end
  where auth.uid() in (c.ella_id, c.pareja_id);
$$;

-- Con llaves nuevas lo compartido ya no se puede leer: se rompe el vínculo.
create function public.unpair_on_new_key()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.couples where new.id in (ella_id, pareja_id);
  delete from public.pair_invites where ella_id = new.id;
  return new;
end;
$$;

create trigger profiles_new_key
  after update of public_key on public.profiles
  for each row when (old.public_key is distinct from new.public_key)
  execute function public.unpair_on_new_key();

revoke execute on function
  public.create_pair_invite(text), public.redeem_pair_invite(text),
  public.my_couple(), public.unpair_on_new_key()
  from public, anon, authenticated;
grant execute on function
  public.create_pair_invite(text), public.redeem_pair_invite(text), public.my_couple()
  to authenticated;

-- Lo que ella comparte, cifrado con su llave: igual en todos sus teléfonos.
create table public.share_prefs (
  couple_id uuid primary key references public.couples (id) on delete cascade,
  payload text not null check (length(payload) <= 512)
);
alter table public.share_prefs enable row level security;
revoke all on public.share_prefs from anon, authenticated;
grant select, insert, update on public.share_prefs to authenticated;
create policy "share_prefs: solo ella" on public.share_prefs
  for all to authenticated
  using (exists (
    select 1 from public.couples c
    where c.id = couple_id and c.ella_id = (select auth.uid())));
