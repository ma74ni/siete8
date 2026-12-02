-- Siete8 is a RIMPE taxpayer and does not charge VAT: the published prices
-- are final. Removes "con IVA" from the texts that live in the database.
-- Each update only replaces the exact old phrase, so a text already edited
-- in the panel is left alone. Amounts do not change.

update public.service
set seo_description = replace(
  seo_description,
  'Precios con IVA desde $8,04.',
  'Precios finales desde $8,04.'
)
where slug = 'firma-electronica';

update public.service
set seo_description = replace(
  seo_description,
  'configuración del dominio y soporte. Precios con IVA.',
  'configuración del dominio y soporte. Precios finales, sin recargos.'
)
where slug = 'hosting';

update public.service
set seo_description = replace(
  seo_description,
  'Planes anuales con precios con IVA.',
  'Planes anuales con precios finales.'
)
where slug = 'correo-corporativo';

update public.post
set body_md = replace(
  body_md,
  'Los precios de cada plan, con IVA incluido, están en la',
  'Los precios finales de cada plan están en la'
)
where slug = 'firma-electronica-en-ecuador';
