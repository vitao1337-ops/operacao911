-- Explicit backend-only intent for private tables; browser roles keep no grants.
create policy user_roles_backend_only on private.user_roles for all to service_role using(true) with check(true);
create policy payment_events_backend_only on private.payment_events for all to service_role using(true) with check(true);
