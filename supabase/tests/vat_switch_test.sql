-- The VAT switch and set_vat (Siete8 is a RIMPE taxpayer and does not charge
-- VAT). Run with `pnpm db:test`.
begin;
create extension if not exists pgtap with schema extensions;

select * from no_plan();

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000f901', 'admin@test.siete8.com'),
  ('00000000-0000-0000-0000-00000000f902', 'user@test.siete8.com');
update public.profile set role = 'admin' where id = '00000000-0000-0000-0000-00000000f901';

-- Seeded: off, at 15 %, and public so the site can read it ----------------------

select is(
  (select value from public.site_settings where key = 'vat' and is_public),
  '{"charges": false, "rate": 0.15}'::jsonb,
  'the VAT switch starts off at 15 %'
);

-- Anonymous and signed-in user without a role ---------------------------------

set local role anon;
select throws_ok(
  $$select public.set_vat(true, 0.15)$$,
  '42501', null, 'anon: cannot change the VAT'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000f902", "role": "authenticated"}', true);
select throws_ok(
  $$select public.set_vat(true, 0.15)$$,
  '42501', null, 'user: cannot change the VAT'
);
reset role;

-- Admin -------------------------------------------------------------------------

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000f901", "role": "authenticated"}', true);

select throws_ok(
  $$select public.set_vat(true, 1.5)$$,
  '22023', null, 'admin: the rate must be between 0 and 1'
);

select lives_ok($$select public.set_vat(true, 0.15)$$, 'admin: turns the VAT on');
select is(
  (select value from public.site_settings where key = 'vat'),
  '{"charges": true, "rate": 0.15}'::jsonb,
  'the switch is saved'
);
select is(
  (select count(*) from public.plan where vat_rate <> 0.15)::int,
  0, 'every plan takes the rate'
);
select is(
  (select round(p.price_without_vat * (1 + p.vat_rate), 2)
   from public.plan p join public.service s on s.id = p.service_id
   where s.slug = 'firma-electronica' and p.holder_type = 'natural' and p.name = '1 año'),
  23.79::numeric, 'published prices go up with the VAT ($20,69 + 15 %)'
);

select lives_ok($$select public.set_vat(false, 0.15)$$, 'admin: turns the VAT off');
select is(
  (select count(*) from public.plan where vat_rate <> 0)::int,
  0, 'every plan goes back to its final price'
);
reset role;

select * from finish();
rollback;
