/**
 * Automatic charges (E11-08, RF-CRM-24): the periods a service marked as
 * "Cobro automático" is missing, the ones coming in the next 30 days and the
 * services that stopped charging. Pure, with relative imports: the panel and
 * netlify/functions/create-periods.mts use the same rules.
 */

import { formatDay } from "./days";
import { formatCents, priceWithVatCents } from "./price";
import {
  type BillingPause,
  billingPause,
  chargesItself,
  type ClientServiceRow,
  currentPeriod,
  dueLimit,
  nextPeriod,
  serviceTitle,
} from "./renewals";

export type NewPeriod = {
  client_service_id: string;
  sold_on: string;
  starts_on: string;
  ends_on: string;
  price_without_vat: number;
  vat_rate: number;
  cost_without_vat: number;
};

/**
 * The periods that follow the current one and start up to `limit`. They count
 * as unpaid, so two in a row stop the rest, unless `assumePaid`.
 */
function periodsUntil(
  service: ClientServiceRow,
  limit: string,
  assumePaid: boolean,
): NewPeriod[] {
  const created: NewPeriod[] = [];
  let state = service;
  while (chargesItself(state)) {
    const next = nextPeriod(state, currentPeriod(state), limit);
    if (!next || next.starts_on > limit) break;
    // Sold the day it starts, not the day the function runs.
    const period = {
      ...next,
      sold_on: next.starts_on,
      client_service_id: service.id,
    };
    created.push(period);
    const total =
      priceWithVatCents(period.price_without_vat, period.vat_rate) / 100;
    state = {
      ...state,
      client_service_period: [
        ...state.client_service_period,
        {
          ...next,
          id: "",
          created_at: "",
          written_off_on: null,
          client_payment: assumePaid ? [{ amount: total }] : [],
        },
      ],
    };
  }
  return created;
}

/**
 * The periods to create today: the ones that already started, months missed
 * included. It stops at two unpaid, so a long gap never piles up debt.
 */
export function missingPeriods(
  services: readonly ClientServiceRow[],
  today: string,
): NewPeriod[] {
  return services.flatMap((service) => periodsUntil(service, today, false));
}

export type UpcomingCharge = {
  key: string;
  clientId: string | null;
  client: string;
  service: string;
  day: string;
  totalCents: number;
};

/** "Próximos cobros": the next 30 days, as if each one were paid on time. */
export function upcomingCharges(
  services: readonly ClientServiceRow[],
  today: string,
): UpcomingCharge[] {
  return services
    .flatMap((service) =>
      periodsUntil(service, dueLimit(today), true).map((period) => ({
        key: `${service.id}-${period.starts_on}`,
        clientId: service.client?.id ?? null,
        client: service.client?.name ?? "",
        service: serviceTitle(service),
        day: period.starts_on,
        totalCents: priceWithVatCents(
          period.price_without_vat,
          period.vat_rate,
        ),
      })),
    )
    .sort(
      (a, b) => a.day.localeCompare(b.day) || a.client.localeCompare(b.client),
    );
}

/** A line of the weekly email. */
export function chargeLine(charge: UpcomingCharge): string {
  return `${charge.client}: ${charge.service}. ${formatDay(charge.day)}. ${formatCents(charge.totalCents)}.`;
}

/** Texts from docs/COPY.md §13. */
export const PAUSE_LABELS: Record<BillingPause, string> = {
  unpaid: "Debe 2 períodos o más",
  written_off: "El último período está como no pagará",
};

export type PausedService = {
  id: string;
  clientId: string | null;
  client: string;
  service: string;
  reason: string;
};

/** "Cobros en pausa" of Hoy: marked to charge, but stopped. */
export function pausedServices(
  services: readonly ClientServiceRow[],
): PausedService[] {
  return services
    .flatMap((service) => {
      const pause = billingPause(service.client_service_period);
      return service.status === "active" && service.auto_bill && pause
        ? [
            {
              id: service.id,
              clientId: service.client?.id ?? null,
              client: service.client?.name ?? "",
              service: serviceTitle(service),
              reason: PAUSE_LABELS[pause],
            },
          ]
        : [];
    })
    .sort((a, b) => a.client.localeCompare(b.client));
}
