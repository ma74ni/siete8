-- Whether Siete8 charges VAT, as one switch in the panel (Configuración).
-- Siete8 is a RIMPE taxpayer and does not charge it today; if the regime
-- changes, turning the switch on adds the VAT to every published price.
--
-- Until now every price was stored as a base plus 15 % VAT that was never
-- really charged. The totals people saw and paid become the stored price,
-- with a 0 % rate: no published price, balance or payment changes, and the
-- profits stop subtracting a VAT that was not collected. Costs are left as
-- they were typed.

-- The switch ------------------------------------------------------------------

-- Public: the site needs it to say "incluye IVA" or "precios finales".
insert into public.site_settings (key, value, is_public)
values ('vat', '{"charges": false, "rate": 0.15}', true)
on conflict (key) do nothing;

-- Stored prices become the totals ---------------------------------------------

-- round(price × (1 + rate), 2), the same total that src/lib/price.ts shows.
update public.plan
set price_without_vat = round(price_without_vat * (1 + vat_rate), 2),
    vat_rate = 0
where vat_rate > 0;

-- Past and current sales: each period keeps the VAT it was sold with, and
-- none was charged.
update public.client_service_period
set price_without_vat = round(price_without_vat * (1 + vat_rate), 2),
    vat_rate = 0
where vat_rate > 0;

update public.proforma
set price_without_vat = round(price_without_vat * (1 + vat_rate), 2),
    vat_rate = 0
where vat_rate > 0;

-- Turning the switch ------------------------------------------------------------

-- Saves the switch and gives every plan its rate in one transaction, so the
-- site never shows prices that disagree with the switch. Sales and proformas
-- keep the rate they were made with.
create function public.set_vat(charges boolean, rate numeric)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'only admins can change the VAT' using errcode = '42501';
  end if;
  if rate is null or rate <= 0 or rate >= 1 then
    raise exception 'VAT rate % is out of range', rate using errcode = '22023';
  end if;

  insert into public.site_settings (key, value, is_public)
  values ('vat', jsonb_build_object('charges', charges, 'rate', rate), true)
  on conflict (key) do update set value = excluded.value, is_public = true;

  update public.plan
  set vat_rate = case when charges then rate else 0 end
  where vat_rate <> case when charges then rate else 0 end;
end;
$$;

revoke execute on function public.set_vat(boolean, numeric) from public, anon;
grant execute on function public.set_vat(boolean, numeric) to authenticated;
