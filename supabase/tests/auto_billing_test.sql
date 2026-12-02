-- Automatic charges (E11-08). Run with `pnpm db:test`.
begin;
create extension if not exists pgtap with schema extensions;

select * from no_plan();

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000fa01', 'admin@test.siete8.com');
update public.profile set role = 'admin' where id = '00000000-0000-0000-0000-00000000fa01';

insert into public.client (id, name) values ('00000000-0000-0000-0000-00000000fac1', 'Cliente de prueba');
insert into public.client_service (id, client_id, service_id, renews_every_value, renews_every_unit) values (
  '00000000-0000-0000-0000-00000000fad1', '00000000-0000-0000-0000-00000000fac1',
  (select id from public.service where slug = 'hosting'), 1, 'month'
);
insert into public.client_service_period (client_service_id, starts_on, ends_on, price_without_vat, vat_rate) values
  ('00000000-0000-0000-0000-00000000fad1', '2026-10-12', '2026-11-12', 13.80, 0);

select is(
  (select auto_bill from public.client_service where id = '00000000-0000-0000-0000-00000000fad1'),
  false, 'a service does not charge on its own unless it is marked'
);
select lives_ok(
  $$update public.client_service set auto_bill = true where id = '00000000-0000-0000-0000-00000000fad1'$$,
  'a service that renews can charge on its own'
);
select throws_ok(
  $$update public.client_service set renews_every_value = null, renews_every_unit = null
    where id = '00000000-0000-0000-0000-00000000fad1'$$,
  '23514', null, 'a one-off payment cannot charge on its own'
);
select throws_ok(
  $$insert into public.client_service_period (client_service_id, starts_on, price_without_vat, vat_rate)
    values ('00000000-0000-0000-0000-00000000fad1', '2026-10-12', 13.80, 0)$$,
  '23505', null, 'a service has one period per start day'
);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000fa01", "role": "authenticated"}', true);
select lives_ok(
  $$select public.import_clients(jsonb_build_array(jsonb_build_object(
    'id', '00000000-0000-0000-0000-00000000fac1',
    'services', (
      select jsonb_agg(jsonb_build_object(
        'service_id', (select id from public.service where slug = 'hosting'),
        'detail', d.detail, 'renews_every_value', 1, 'renews_every_unit', 'month',
        'period', jsonb_build_object('starts_on', '2026-10-01', 'ends_on', '2026-11-01',
          'price_without_vat', 10, 'vat_rate', 0)
      ) || d.extra)
      from (values ('marcado', '{"auto_bill": true}'::jsonb), ('sin marcar', '{}'::jsonb)) as d (detail, extra)
    ))))$$,
  'import_clients takes auto_bill, or leaves it out'
);
select set_eq(
  $$select detail, auto_bill from public.client_service
    where client_id = '00000000-0000-0000-0000-00000000fac1' and detail is not null$$,
  $$values ('marcado', true), ('sin marcar', false)$$,
  'import_clients saves auto_bill'
);
reset role;

select * from finish();
rollback;
