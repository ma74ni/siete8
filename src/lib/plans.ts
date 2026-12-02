import { priceWithVatCents } from "@/lib/price";

export type PlanSummary = {
  id: string;
  name: string;
  priceWithoutVat: number;
  vatRate: number;
  recommended: boolean;
  sortOrder: number;
};

const byOrder = (a: PlanSummary, b: PlanSummary) => a.sortOrder - b.sortOrder;
const total = (plan: PlanSummary) =>
  priceWithVatCents(plan.priceWithoutVat, plan.vatRate);

/**
 * The three plans shown in the home page's featured service (COPY §3): the
 * cheapest, the recommended one and the one after it, in panel order.
 * Falls back to the first plans when there is no recommended one.
 */
export function featuredPlans(plans: PlanSummary[]): PlanSummary[] {
  const ordered = [...plans].sort(byOrder);
  const recommendedIndex = ordered.findIndex((plan) => plan.recommended);
  if (recommendedIndex === -1) return ordered.slice(0, 3);

  const cheapest = ordered.reduce((min, plan) =>
    total(plan) < total(min) ? plan : min,
  );
  const picked = new Set([
    cheapest,
    ordered[recommendedIndex]!,
    ...ordered.slice(recommendedIndex + 1, recommendedIndex + 2),
  ]);
  return ordered.filter((plan) => picked.has(plan));
}

type PlanDuration = {
  durationValue: number | null;
  durationUnit: "day" | "month" | "year" | null;
};

/**
 * Whether the price of every plan is for one year (hosting, email), so the
 * site can say "por año". False when there are no plans or any plan lasts
 * something else, like the signature's 7 days or 2 years.
 */
export function isPricedPerYear(plans: PlanDuration[]): boolean {
  return (
    plans.length > 0 &&
    plans.every(
      (plan) => plan.durationValue === 1 && plan.durationUnit === "year",
    )
  );
}

/** Lowest total with VAT among the plans, in cents; null when there are none. */
export function lowestPriceCents(plans: PlanSummary[]): number | null {
  if (plans.length === 0) return null;
  return Math.min(...plans.map(total));
}

export type PriceNotes = {
  /** Under the "Planes" title. */
  summary: string;
  /** Under each price; undefined when the plan name already says it all. */
  underPrice: string | undefined;
  /** After "Desde $X" in the hero. */
  afterFrom: string;
};

/**
 * The texts around the prices (COPY §4 and §16). While Siete8 does not charge
 * VAT (RIMPE) they never mention it; with the VAT switch on they say the
 * prices include it.
 */
export function priceNotes({
  chargesVat,
  pricedPerYear,
}: {
  chargesVat: boolean;
  pricedPerYear: boolean;
}): PriceNotes {
  if (chargesVat) {
    return {
      summary: "Todos los precios incluyen IVA.",
      underPrice: pricedPerYear ? "por año, incluye IVA" : "incluye IVA",
      afterFrom: pricedPerYear ? " por año, incluye IVA" : ", incluye IVA",
    };
  }
  return pricedPerYear
    ? {
        summary: "Precios finales por año, sin recargos.",
        underPrice: "por año",
        afterFrom: " por año",
      }
    : {
        summary: "Precios finales, sin recargos.",
        underPrice: undefined,
        afterFrom: "",
      };
}
