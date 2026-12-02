-- Automatic charges (E11-08): the period after the current one is created by
-- a daily Netlify function (src/lib/auto-billing.ts) instead of by hand.

alter table public.client_service
  add column auto_bill boolean not null default false,
  -- A one-off payment has no next period to charge.
  add constraint client_service_auto_bill_renews
    check (not auto_bill or renews_every_unit is not null);

-- What is charged by the month starts with it on.
update public.client_service
set auto_bill = true
where status = 'active' and renews_every_unit = 'month';

-- The daily function may run twice, or after a renewal by hand: the same
-- service never has two periods that start on the same day.
create unique index client_service_period_start_key
  on public.client_service_period (client_service_id, starts_on);

-- import_clients ----------------------------------------------------------------

-- Same as in 20261013045632_client_payments, plus auto_bill per service.
create or replace function public.import_clients(payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  c jsonb;
  s jsonb;
  p jsonb;
  v_client_id uuid;
  v_service_id uuid;
  v_period_id uuid;
  v_first_id uuid;
  v_created int := 0;
  v_existing int := 0;
  v_services int := 0;
begin
  if not public.is_admin() then
    raise exception 'only admins can import clients' using errcode = '42501';
  end if;
  if jsonb_typeof(payload) <> 'array' then
    raise exception 'payload must be an array' using errcode = '22023';
  end if;

  for c in select * from jsonb_array_elements(payload) loop
    -- An existing client: by id (adding a service from its page) or by tax_id.
    v_client_id := null;
    if nullif(c ->> 'id', '') is not null then
      select id into v_client_id from public.client where id = (c ->> 'id')::uuid;
      if v_client_id is null then
        raise exception 'client % not found', c ->> 'id' using errcode = 'P0002';
      end if;
    elsif nullif(c ->> 'tax_id', '') is not null then
      select id into v_client_id from public.client where tax_id = c ->> 'tax_id';
    end if;

    if v_client_id is null then
      insert into public.client (kind, name, tax_id, phone, email, notes, lead_id)
      values (
        coalesce(c ->> 'kind', 'person')::public.client_kind,
        c ->> 'name',
        nullif(c ->> 'tax_id', ''),
        nullif(c ->> 'phone', ''),
        nullif(c ->> 'email', ''),
        nullif(c ->> 'notes', ''),
        nullif(c ->> 'lead_id', '')::uuid
      )
      returning id into v_client_id;
      v_created := v_created + 1;
    else
      v_existing := v_existing + 1;
    end if;
    v_first_id := coalesce(v_first_id, v_client_id);

    for s in select * from jsonb_array_elements(coalesce(c -> 'services', '[]'::jsonb)) loop
      insert into public.client_service (
        client_id, service_id, plan_id, detail, renews_every_value, renews_every_unit, auto_bill, notes
      )
      values (
        v_client_id,
        (s ->> 'service_id')::uuid,
        nullif(s ->> 'plan_id', '')::uuid,
        nullif(s ->> 'detail', ''),
        (s ->> 'renews_every_value')::integer,
        nullif(s ->> 'renews_every_unit', '')::public.duration_unit,
        coalesce((s ->> 'auto_bill')::boolean, false),
        nullif(s ->> 'notes', '')
      )
      returning id into v_service_id;

      p := s -> 'period';
      insert into public.client_service_period (
        client_service_id, sold_on, starts_on, ends_on, price_without_vat, vat_rate, cost_without_vat
      )
      values (
        v_service_id,
        coalesce((p ->> 'sold_on')::date, current_date),
        (p ->> 'starts_on')::date,
        nullif(p ->> 'ends_on', '')::date,
        (p ->> 'price_without_vat')::numeric,
        (p ->> 'vat_rate')::numeric,
        coalesce((p ->> 'cost_without_vat')::numeric, 0)
      )
      returning id into v_period_id;

      -- Already paid (the import's "pagado" column): one payment for the
      -- total, computed by the app with the shared VAT function.
      if nullif(p ->> 'paid_amount', '') is not null then
        insert into public.client_payment (period_id, paid_on, amount, method)
        values (
          v_period_id,
          coalesce((p ->> 'sold_on')::date, current_date),
          (p ->> 'paid_amount')::numeric,
          'other'
        );
      end if;
      v_services := v_services + 1;
    end loop;
  end loop;

  return jsonb_build_object(
    'clients_created', v_created,
    'clients_existing', v_existing,
    'services_created', v_services,
    'first_client_id', v_first_id
  );
end;
$$;
