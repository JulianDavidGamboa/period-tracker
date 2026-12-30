-- La cara de la mascota se mantiene de un día al otro y cambia cuando ella califica: se guarda
-- el día (el de su teléfono) y la hora (la del servidor) de cada calificación.
alter table public.care_acts add column rated_day date, add column rated_at timestamptz;
update public.care_acts set rated_day = day, rated_at = created_at where status <> 'pendiente';
alter table public.care_acts
  add constraint care_acts_rated_day check ((status = 'pendiente') = (rated_day is null));
grant update (rated_day) on public.care_acts to authenticated;

create function public.stamp_care_rating()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.rated_at := now();
  return new;
end;
$$;
revoke execute on function public.stamp_care_rating() from public, anon, authenticated;
create trigger care_acts_rated
  before update on public.care_acts
  for each row execute function public.stamp_care_rating();

drop view public.care_average;
-- Un grupo por día en que ella calificó. security_invoker respeta las políticas de quien consulta.
create view public.care_average with (security_invoker = true) as
  select couple_id, rated_day as day, avg(rating)::float8 as average, count(*)::int as accepted,
    max(rated_at) as rated_at
  from public.care_acts
  where status = 'aceptado'
  group by couple_id, rated_day;
revoke all on public.care_average from anon, authenticated;
grant select on public.care_average to authenticated;
