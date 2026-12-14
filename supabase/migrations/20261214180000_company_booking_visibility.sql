-- Respect company settings for online booking / partner pool (defaults = current behaviour).

create or replace function public.list_bookable_companies()
returns table (
  id uuid,
  name text,
  slug text
)
language sql
stable
security definer
set search_path = public
as $$
  select c.id, c.name, c.slug
  from public.companies c
  where c.is_active = true
    and coalesce((c.settings ->> 'accept_online_booking')::boolean, true) = true
  order by c.name;
$$;

revoke all on function public.list_bookable_companies() from public;
grant execute on function public.list_bookable_companies() to authenticated;

create or replace function public.list_partner_pool_companies()
returns table (
  id uuid,
  name text,
  slug text
)
language sql
stable
security definer
set search_path = public
as $$
  select c.id, c.name, c.slug
  from public.companies c
  where c.is_active = true
    and coalesce((c.settings ->> 'accept_online_booking')::boolean, true) = true
    and coalesce((c.settings ->> 'partner_pool_opt_in')::boolean, true) = true
  order by c.name;
$$;

revoke all on function public.list_partner_pool_companies() from public;
grant execute on function public.list_partner_pool_companies() to authenticated;
grant execute on function public.list_partner_pool_companies() to service_role;
