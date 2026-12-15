-- Fase 3: un registro cifrado por día. El servidor no ve la fecha ni el contenido:
-- day_id es el HMAC de la fecha con una llave que solo tiene su teléfono.

create table public.cycle_entries (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day_id text not null check (length(day_id) = 43),
  payload text not null check (length(payload) <= 8192),
  updated_at timestamptz not null default now(),
  primary key (user_id, day_id)
);

alter table public.cycle_entries enable row level security;

revoke all on public.cycle_entries from anon, authenticated;
-- delete: al empezar de cero, lo anterior queda ilegible y se borra.
grant select, insert, update, delete on public.cycle_entries to authenticated;

create policy "cycle_entries: solo los propios" on public.cycle_entries
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
