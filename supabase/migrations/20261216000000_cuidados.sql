-- Fase 6: cuidados. La pareja los crea y ella los califica. La descripción llega cifrada; el
-- estado, la calificación y el día quedan en claro para calcular el promedio.

create table public.care_acts (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  day date not null,
  payload text not null check (length(payload) <= 512),
  status text not null default 'pendiente'
    check (status in ('pendiente', 'aceptado', 'rechazado')),
  rating smallint check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  check ((status = 'aceptado') = (rating is not null))
);
create index care_acts_couple_day on public.care_acts (couple_id, day);

alter table public.care_acts enable row level security;
revoke all on public.care_acts from anon, authenticated;
grant select on public.care_acts to authenticated;
-- Al crear no se puede fijar el estado ni la calificación; al calificar no se toca lo demás.
grant insert (couple_id, day, payload) on public.care_acts to authenticated;
grant update (status, rating) on public.care_acts to authenticated;

create policy "care_acts: leer los dos" on public.care_acts
  for select to authenticated
  using (exists (
    select 1 from public.couples c
    where c.id = couple_id and (select auth.uid()) in (c.ella_id, c.pareja_id)));
create policy "care_acts: crea la pareja" on public.care_acts
  for insert to authenticated
  with check (exists (
    select 1 from public.couples c
    where c.id = couple_id and c.pareja_id = (select auth.uid())));
create policy "care_acts: califica ella una vez" on public.care_acts
  for update to authenticated
  using (status = 'pendiente' and exists (
    select 1 from public.couples c
    where c.id = couple_id and c.ella_id = (select auth.uid())))
  with check (exists (
    select 1 from public.couples c
    where c.id = couple_id and c.ella_id = (select auth.uid())));

-- security_invoker: la vista respeta las políticas de quien la consulta.
create view public.care_average with (security_invoker = true) as
  select couple_id, day, avg(rating)::float8 as average, count(*)::int as accepted
  from public.care_acts
  where status = 'aceptado'
  group by couple_id, day;
revoke all on public.care_average from anon, authenticated;
grant select on public.care_average to authenticated;

alter publication supabase_realtime add table public.care_acts;
