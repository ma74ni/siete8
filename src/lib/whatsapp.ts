import { formatPriceWithVat } from "@/lib/price";

/**
 * wa.me link that opens a chat with Siete8 and the message already typed.
 * `waMe` is the commercial number from the site settings (E4-08), never a
 * number written in the code.
 */
export function whatsappUrl(message: string, waMe: string): string {
  return `https://wa.me/${waMe}?text=${encodeURIComponent(message)}`;
}

/**
 * wa.me link to chat with a lead from the panel (E4-07). Ecuadorian numbers
 * typed locally (099…) get the country code: 59399…
 */
export function whatsappChatUrl(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const international = digits.startsWith("0")
    ? `593${digits.slice(1)}`
    : digits;
  return `https://wa.me/${international}`;
}

// Prefilled messages, verbatim from docs/COPY.md §2.
const INTRO = "Hola, vengo del sitio de Siete8.";

/** General button: the visitor completes the sentence. */
export function generalMessage(): string {
  return `${INTRO} Quiero información sobre:`;
}

/** Button on a service page. */
export function serviceMessage(service: string): string {
  return `${INTRO} Quiero información sobre ${service}.`;
}

const HOLDER_LABELS = {
  natural: "persona natural",
  legal_entity: "representante legal",
} as const;

/** "Solicitar" on a row of the signature plans. */
export function signaturePlanMessage(plan: {
  holder: keyof typeof HOLDER_LABELS;
  /** Validity as the plan is named: "7 días", "1 año". */
  validity: string;
  priceWithoutVat: number;
  vatRate: number;
  /** The VAT switch: while off (RIMPE) the message never mentions VAT. */
  chargesVat: boolean;
}): string {
  const price = `${formatPriceWithVat(plan.priceWithoutVat, plan.vatRate)}${plan.chargesVat ? " con IVA" : ""}`;
  return `${INTRO} Quiero una firma electrónica de ${HOLDER_LABELS[plan.holder]} con vigencia de ${plan.validity} (${price}).`;
}
