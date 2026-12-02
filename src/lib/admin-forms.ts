import { z } from "zod";

import {
  EMAIL,
  normalizePhone,
  normalizeTaxId,
  PHONE,
  TAX_ID,
} from "@/lib/client-contact";
import { isDay } from "@/lib/days";

/**
 * Schemas of the panel forms (E4-02, E4-03). They parse `FormData` values
 * as sent by the browser: empty text means "no value", checkboxes are "on"
 * or missing, and prices accept a decimal comma. Server Actions validate
 * with them before writing (CLAUDE.md: every panel write is checked with Zod).
 */

/** Trimmed text; an empty field becomes null. */
const optionalText = (max: number) =>
  z
    .string()
    .optional()
    .transform((value) => value?.trim() || null)
    .pipe(z.string().max(max).nullable());

const requiredText = (max: number) => z.string().trim().min(1).max(max);

/** Unchecked checkboxes are not sent at all. */
const checkbox = z
  .string()
  .optional()
  .transform((value) => value === "on");

/** "17,99" or "17.99" → 17.99, with at most two decimals. */
export const money = z
  .string()
  .trim()
  .transform((value) => value.replace(",", "."))
  .pipe(z.string().regex(/^\d{1,8}(\.\d{1,2})?$/))
  .transform(Number);

/** VAT typed as a percentage ("15") and stored as a rate (0.15). */
const vatPercent = z
  .string()
  .trim()
  .transform((value) => value.replace(",", "."))
  .pipe(z.string().regex(/^\d{1,3}(\.\d{1,2})?$/))
  .transform(Number)
  .pipe(z.number().min(0).max(100))
  .transform((percent) => Math.round(percent * 100) / 10_000);

const order = z.coerce.number().int().min(0).max(10_000);

export const holderType = z.enum(["natural", "legal_entity", "not_applicable"]);

export const serviceForm = z.object({
  id: z.uuid(),
  visible: checkbox,
  summary: optionalText(400),
  body_md: optionalText(10_000),
  timeline: optionalText(60),
  price_note: optionalText(60),
  requirements_intro: optionalText(400),
  closing_title: optionalText(120),
  seo_title: optionalText(70),
  seo_description: optionalText(160),
  related_service_id: z
    .string()
    .optional()
    .transform((value) => value || null)
    .pipe(z.uuid().nullable()),
  cross_sell_text: optionalText(300),
  cross_sell_cta: optionalText(60),
});

export const idForm = z.object({ id: z.uuid() });

/** Whether a route parameter is a valid id, before querying with it. */
export function isUuid(value: string): boolean {
  return z.uuid().safeParse(value).success;
}

/** One requirement per line; blank lines are dropped. */
export const requirementLines = z
  .string()
  .transform((value) =>
    value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
  )
  .pipe(z.array(z.string().max(300)).max(20));

export const requirementsForm = z.object({
  service_id: z.uuid(),
  holder_type: holderType,
  items: requirementLines,
});

export const stepForm = z.object({
  id: z.uuid().optional(),
  service_id: z.uuid(),
  body: requiredText(300),
  sort_order: order,
});

export const faqForm = z.object({
  id: z.uuid().optional(),
  service_id: z.uuid(),
  question: requiredText(200),
  answer: requiredText(1000),
  sort_order: order,
});

/** An empty note removes it. */
export const holderNoteForm = z.object({
  service_id: z.uuid(),
  holder_type: holderType,
  body: optionalText(300),
});

// Portfolio (E4-06) ------------------------------------------------------------

/** Same rule as the `slug` check constraints in the database. */
export const slug = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .max(80);

/** Lowercase, accents removed, words joined by hyphens: "Año Nuevo" → "ano-nuevo". */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

export const projectStatus = z.enum([
  "in_development",
  "active",
  "internal",
  "replaced",
  "archived",
]);

export const projectForm = z
  .object({
    id: z.uuid().optional(),
    title: requiredText(120),
    slug,
    status: projectStatus,
    client_name: optionalText(120),
    show_client_name: checkbox,
    sector: optionalText(120),
    year: z
      .string()
      .optional()
      .transform((value) => (value?.trim() ? Number(value) : null))
      .pipe(z.number().int().min(2000).max(2100).nullable()),
    summary: optionalText(300),
    challenge_md: optionalText(5000),
    solution_md: optionalText(5000),
    results_md: optionalText(5000),
    /** Comma separated: "Laravel, MySQL". */
    tech_stack: z
      .string()
      .optional()
      .transform((value) =>
        (value ?? "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      )
      .pipe(z.array(z.string().max(40)).max(20)),
    live_url: optionalText(300).pipe(
      z
        .string()
        .regex(/^https:\/\/\S+$/)
        .nullable(),
    ),
    featured: checkbox,
    published: checkbox,
    sort_order: order,
  })
  // Same rule as the database: the card shows the client's name or the sector.
  .refine(
    (project) =>
      project.show_client_name
        ? project.client_name !== null
        : project.sector !== null,
    { path: ["sector"] },
  );

/** Images accepted by the Storage bucket (E1-08). */
export const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export const imageFile = z
  .instanceof(File)
  .refine((file) => file.size > 0 && file.size <= MAX_IMAGE_BYTES)
  .refine((file) => IMAGE_TYPES.includes(file.type));

export const projectImageForm = z.object({
  project_id: z.uuid(),
  alt: requiredText(200),
  device: z.enum(["desktop", "mobile"]),
  sort_order: order,
});

export const projectCoverForm = z.object({ project_id: z.uuid() });

export const projectServicesForm = z.object({
  project_id: z.uuid(),
  service_ids: z.array(z.uuid()).max(20),
});

// Blog (E4-05) ------------------------------------------------------------------

export const postForm = z
  .object({
    id: z.uuid().optional(),
    title: requiredText(160),
    slug,
    excerpt: optionalText(300),
    body_md: optionalText(40_000),
    author_name: optionalText(80),
    status: z.enum(["draft", "published"]),
    /** `datetime-local` value in Quito time; empty means "now" when publishing. */
    published_at: z
      .string()
      .optional()
      .transform((value) => value?.trim() || null)
      .pipe(
        z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
          .nullable(),
      ),
    seo_title: optionalText(70),
    seo_description: optionalText(160),
    service_id: z
      .string()
      .optional()
      .transform((value) => value || null)
      .pipe(z.uuid().nullable()),
  })
  // Same rule as the database: a published article needs its body.
  .refine((post) => post.status === "draft" || post.body_md !== null, {
    path: ["body_md"],
  });

export const postCoverForm = z.object({ post_id: z.uuid() });

// Leads (E4-07) -----------------------------------------------------------------

export const leadStatus = z.enum([
  "new",
  "contacted",
  "proposal_sent",
  "won",
  "lost",
]);
export const leadSource = z.enum(["form", "whatsapp", "assistant"]);

/** "Seguimiento": a lost lead says why (E11-05); other statuses drop the reason. */
export const leadAdminForm = z
  .object({
    id: z.uuid(),
    status: leadStatus,
    lost_reason: optionalText(500),
    notes: optionalText(4000),
  })
  .transform((lead) =>
    lead.status === "lost" ? lead : { ...lead, lost_reason: null },
  )
  .refine((lead) => lead.status !== "lost" || lead.lost_reason !== null, {
    path: ["lost_reason"],
  });

/** Filters of the leads list, from the address; unknown values are dropped. */
export const leadFilters = z.object({
  estado: leadStatus.optional().catch(undefined),
  origen: leadSource.optional().catch(undefined),
  servicio: z.uuid().optional().catch(undefined),
});

// Clients (E11-01) ----------------------------------------------------------------

const optionalUuid = z
  .string()
  .optional()
  .transform((value) => value || null)
  .pipe(z.uuid().nullable());

/** Value of an `<input type="date">`. */
const day = z.string().refine(isDay);
const optionalDay = z
  .string()
  .optional()
  .transform((value) => value?.trim() || null)
  .pipe(z.string().refine(isDay).nullable());

/** A phone written any way ("099 123-4567"), kept as digits; empty: none. */
const optionalPhone = z
  .string()
  .optional()
  .transform((value) => (value?.trim() ? normalizePhone(value) : null))
  .pipe(z.string().regex(PHONE).nullable());

const optionalEmail = optionalText(200).pipe(
  z.string().regex(EMAIL).nullable(),
);

export const clientForm = z
  .object({
    id: z.uuid().optional(),
    kind: z.enum(["person", "company"]),
    name: requiredText(200),
    tax_id: z
      .string()
      .optional()
      .transform((value) => (value?.trim() ? normalizeTaxId(value) : null))
      .pipe(z.string().regex(TAX_ID).nullable()),
    phone: optionalPhone,
    email: optionalEmail,
    notes: optionalText(4000),
  })
  // Same rule as the database: a company has a 13-digit RUC.
  .refine(
    (client) =>
      client.kind !== "company" ||
      client.tax_id === null ||
      client.tax_id.length === 13,
    { path: ["tax_id"] },
  );

/** "Se renueva cada": a number and a unit; no unit means a one-off payment. */
const renewalFields = {
  renews_every_value: z
    .string()
    .optional()
    .transform((value) => (value?.trim() ? Number(value) : null))
    .pipe(z.number().int().min(1).max(999).nullable()),
  renews_every_unit: z
    .string()
    .optional()
    .transform((value) => value || null)
    .pipe(z.enum(["day", "month", "year"]).nullable()),
};

function withRenewal<
  T extends {
    renews_every_value: number | null;
    renews_every_unit: "day" | "month" | "year" | null;
  },
>(form: T): T {
  return form.renews_every_unit === null
    ? { ...form, renews_every_value: null }
    : { ...form, renews_every_value: form.renews_every_value ?? 1 };
}

/**
 * A plan of a service. Its "Se renueva cada" is the plan's duration, which
 * pre-fills the renewal of the clients' services that use it.
 */
export const planForm = z
  .object({
    id: z.uuid().optional(),
    service_id: z.uuid(),
    name: requiredText(60),
    detail: optionalText(200),
    holder_type: holderType,
    /** The VAT rate is not typed: every plan follows the VAT switch. */
    price_without_vat: money,
    visible: checkbox,
    recommended: checkbox,
    sort_order: order,
    /** What the plan costs Siete8 (E11-01); empty: no direct cost. */
    cost_without_vat: z
      .string()
      .optional()
      .transform((value) => value?.trim() || null)
      .pipe(money.nullable()),
    ...renewalFields,
  })
  .transform(withRenewal)
  .transform(({ renews_every_value, renews_every_unit, ...plan }) => ({
    ...plan,
    duration_value: renews_every_value,
    duration_unit: renews_every_unit,
  }));

const periodFields = {
  sold_on: day,
  starts_on: day,
  /** Empty: it does not expire. */
  ends_on: optionalDay,
  price_without_vat: money,
  vat_rate: vatPercent,
  cost_without_vat: z
    .string()
    .optional()
    .transform((value) => value?.trim() || "0")
    .pipe(money),
};

const datesInOrder = (period: { starts_on: string; ends_on: string | null }) =>
  period.ends_on === null || period.ends_on > period.starts_on;

/** A one-off payment has no next period to charge (E11-08). */
const withAutoBill = <
  T extends { auto_bill: boolean; renews_every_unit: string | null },
>(
  form: T,
): T => ({
  ...form,
  auto_bill: form.auto_bill && form.renews_every_unit !== null,
});

/** The issue of a service that renews and has no "Hasta". */
export const MISSING_END = "missing_end";

/** A service of a client with its first period (new client or "Agregar servicio"). */
export const clientServiceForm = z
  .object({
    client_id: z.uuid().optional(),
    service_id: z.uuid(),
    plan_id: optionalUuid,
    detail: optionalText(200),
    /** Not `notes`: the new client form also has the client's notes. */
    service_notes: optionalText(4000),
    auto_bill: checkbox,
    ...renewalFields,
    ...periodFields,
  })
  .transform(withRenewal)
  .transform(withAutoBill)
  .refine(datesInOrder, { path: ["ends_on"] })
  // Without it the service never shows up as due or charged.
  .refine((form) => form.renews_every_unit === null || form.ends_on !== null, {
    path: ["ends_on"],
    message: MISSING_END,
  });

export const clientServiceUpdateForm = z
  .object({
    id: z.uuid(),
    plan_id: optionalUuid,
    detail: optionalText(200),
    notes: optionalText(4000),
    auto_bill: checkbox,
    ...renewalFields,
  })
  .transform(withRenewal)
  .transform(withAutoBill);

export const periodForm = z
  .object({ id: z.uuid(), ...periodFields })
  .refine(datesInOrder, { path: ["ends_on"] });

/** The lead a new client comes from ("Crear cliente", E11-05). */
export const clientLeadForm = z.object({ lead_id: optionalUuid });

// Proformas (E11-05) --------------------------------------------------------------

/** "Nueva proforma": what was offered to a lead, without VAT; never zero. */
export const proformaForm = z.object({
  lead_id: z.uuid(),
  service_id: z.uuid(),
  plan_id: optionalUuid,
  price_without_vat: money.refine((price) => price > 0),
  vat_rate: vatPercent,
  sent_on: day,
});

/**
 * "Aceptar proforma": the proforma to accept. The client and its service come
 * with the same fields (and schemas) as "Nuevo cliente".
 */
export const acceptProformaForm = z.object({ proforma_id: z.uuid() });

// Manual leads (E11-07) -------------------------------------------------------------

/**
 * "Nuevo lead" (RF-CRM-23): someone who wrote on WhatsApp. Same contact rules
 * as a client; the admin confirms the person agreed to be contacted (LOPDP,
 * RNF-19), which is what the database's `consent_at` records.
 */
export const newLeadForm = z
  .object({
    name: requiredText(120),
    phone: optionalPhone,
    email: optionalEmail,
    service_id: optionalUuid,
    plan_id: optionalUuid,
    message: optionalText(2000),
    notes: optionalText(4000),
    consent: z.literal("on"),
  })
  // Its own path: an invalid phone reports "phone", a missing one "contact".
  .refine((lead) => lead.phone !== null || lead.email !== null, {
    path: ["contact"],
  })
  .refine((lead) => lead.plan_id === null || lead.service_id !== null, {
    path: ["plan_id"],
  });

/** "Renovar" (E11-04): the next period of a client service, which always ends. */
export const renewForm = z
  .object({ client_service_id: z.uuid(), ...periodFields, ends_on: day })
  .refine(datesInOrder, { path: ["ends_on"] });

// Client payments (E11-02) ------------------------------------------------------

export const paymentForm = z.object({
  period_id: z.uuid(),
  paid_on: day,
  /** What the client paid, VAT included. */
  amount: money.pipe(z.number().positive()),
  method: z.enum(["transfer", "cash", "card", "other"]),
  notes: optionalText(1000),
});

export const periodIdForm = z.object({ period_id: z.uuid() });

export const writeOffForm = z.object({
  id: z.uuid(),
  reason: requiredText(300),
});

export const markPaidBeforeForm = z.object({ before: day });

// Purchases (E11-03) ---------------------------------------------------------------

const quantity = z.coerce.number().int().min(1).max(10_000);

/** Money left empty counts as zero (taxes that do not apply). */
const moneyOrZero = z
  .string()
  .optional()
  .transform((value) => value?.trim() || "0")
  .pipe(money);

export const purchaseForm = z
  .object({
    id: z.uuid().optional(),
    /** An existing provider, or "new" with `provider_name`. */
    provider_id: z.union([z.uuid(), z.literal("new")]),
    provider_name: optionalText(120),
    concept: requiredText(200),
    charge_to: z.enum(["client", "services"]),
    client_service_id: optionalUuid,
    /** Read with `formData.getAll`: one value per checked service. */
    service_ids: z.array(z.uuid()).max(30),
    ...renewalFields,
    auto_renew: checkbox,
    quantity,
    unit_cost: money,
    notes: optionalText(4000),
  })
  .transform(withRenewal)
  .refine((form) => form.provider_id !== "new" || form.provider_name !== null, {
    path: ["provider_name"],
  })
  .refine(
    (form) => form.charge_to !== "client" || form.client_service_id !== null,
    { path: ["client_service_id"] },
  )
  // Charged to one client or to services, never both.
  .transform(({ charge_to, ...form }) =>
    charge_to === "client"
      ? { ...form, service_ids: [] }
      : { ...form, client_service_id: null },
  );

/** A payment to a provider; names do not clash with the purchase's fields. */
export const purchasePaymentForm = z
  .object({
    purchase_id: z.uuid().optional(),
    paid_on: day,
    covers_from: day,
    /** Empty: it does not expire. */
    covers_to: optionalDay,
    paid_quantity: quantity,
    amount: money,
    vat_amount: moneyOrZero,
    isd_amount: moneyOrZero,
    payment_notes: optionalText(1000),
  })
  .refine(
    (payment) =>
      payment.covers_to === null || payment.covers_to > payment.covers_from,
    { path: ["covers_to"] },
  );

export const licenseForm = z
  .object({
    purchase_id: z.uuid(),
    email: optionalEmail,
    client_service_id: optionalUuid,
  })
  .refine(
    (license) => license.email !== null || license.client_service_id !== null,
    { path: ["email"] },
  );

/** Search and filter of the clients list, from the address. */
export const clientFilters = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  servicio: z.uuid().optional().catch(undefined),
});

// Links page (/enlaces) ----------------------------------------------------------

export const linkButtonForm = z
  .object({
    id: z.uuid().optional(),
    label: requiredText(60),
    kind: z.enum(["url", "whatsapp", "latest_post"]),
    url: z
      .string()
      .optional()
      .transform((value) => value?.trim() || null),
    highlight: checkbox,
    visible: checkbox,
    sort_order: order,
  })
  // Only plain links take an address: a page of the site or https.
  .transform((form) => ({
    ...form,
    url: form.kind === "url" ? form.url : null,
  }))
  .refine(
    (form) =>
      form.kind !== "url" ||
      (form.url !== null && /^(\/|https:\/\/)\S*$/.test(form.url)),
    { path: ["url"] },
  );

/** Result of a panel Server Action, shown next to its form. */
export type FormState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

export const IDLE: FormState = { status: "idle" };

/** Plain object from FormData, for `schema.safeParse`. */
export function formValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}
