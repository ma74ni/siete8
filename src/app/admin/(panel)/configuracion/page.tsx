import { ActionForm } from "@/components/admin/action-form";
import { Section } from "@/components/admin/fields";
import { PageHeader } from "@/components/admin/page-header";
import { CheckboxField } from "@/components/form/checkbox-field";
import { FormField } from "@/components/form/form-field";
import { formatPercent } from "@/lib/price";
import { requireAdmin } from "@/server/auth";
import { saveSettings, saveVat } from "@/server/admin-settings-actions";
import { getSiteSettings } from "@/server/site-settings";

// Texts from docs/COPY.md §13.

/** Rows offered for social networks: the current ones plus empty slots. */
const SOCIAL_ROWS = 8;

/**
 * Site settings (E4-08, RF-ADM-08): WhatsApp, hours, phone, email and social
 * networks. Saving updates every page of the site. The VAT switch has its
 * own form: it changes every published price.
 */
export default async function SettingsPage() {
  await requireAdmin();
  const settings = await getSiteSettings();
  const rows = Array.from(
    { length: SOCIAL_ROWS },
    (_, index) => settings.social[index] ?? { label: "", url: "" },
  );

  return (
    <div className="flex max-w-[64rem] flex-col gap-8">
      <PageHeader
        title="Configuración"
        intro="Lo que guardes aquí cambia en todo el sitio: los botones de WhatsApp, el pie de página, Contacto y los datos para Google."
      />
      <ActionForm
        action={saveSettings}
        submitLabel="Guardar configuración"
        resetKey={JSON.stringify(settings)}
      >
        <Section title="WhatsApp y horario">
          <FormField
            label="WhatsApp"
            name="whatsapp"
            type="tel"
            required
            defaultValue={settings.whatsapp.number}
            hint="Como se marca en Ecuador, con el 0: 0967155626. Los enlaces de WhatsApp se arman solos."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              label="Abre"
              name="from"
              type="time"
              required
              defaultValue={settings.whatsapp.from}
            />
            <FormField
              label="Cierra"
              name="to"
              type="time"
              required
              defaultValue={settings.whatsapp.to}
              hint="Todos los días. Los textos escritos a mano en los servicios (pasos, preguntas) se cambian en cada servicio."
            />
          </div>
        </Section>
        <Section title="Teléfono y correo">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              label="Teléfono"
              name="phone"
              type="tel"
              required
              defaultValue={settings.phone}
            />
            <FormField
              label="Correo"
              name="email"
              type="email"
              required
              defaultValue={settings.email}
            />
          </div>
        </Section>
        <Section title="Redes sociales">
          <p className="max-w-[68ch]">
            En el pie de página y en Contacto, en este orden. Deja la fila vacía
            para quitar una red.
          </p>
          <ul className="flex flex-col gap-4">
            {rows.map((row, index) => (
              <li key={index} className="grid gap-4 md:grid-cols-[12rem_1fr]">
                <FormField
                  label={`Red ${index + 1}`}
                  name="social_label"
                  id={`social-label-${index}`}
                  maxLength={30}
                  defaultValue={row.label}
                  hint={index === 0 ? "Ej: Instagram" : undefined}
                />
                <FormField
                  label="Enlace"
                  name="social_url"
                  id={`social-url-${index}`}
                  type="url"
                  defaultValue={row.url}
                  hint={index === 0 ? "Con https://" : undefined}
                />
              </li>
            ))}
          </ul>
        </Section>
      </ActionForm>
      <ActionForm
        action={saveVat}
        submitLabel="Guardar IVA"
        resetKey={JSON.stringify(settings.vat)}
      >
        <Section title="IVA">
          <p className="max-w-[68ch]">
            Como contribuyente RIMPE no cobras IVA: los precios son finales y el
            sitio no menciona el IVA. Si cambias de régimen, enciéndelo: todos
            los planes suben con el IVA y el sitio dice &quot;incluye IVA&quot;.
            Las ventas y proformas ya registradas conservan el IVA con que se
            hicieron.
          </p>
          <CheckboxField
            id="field-charges"
            name="charges"
            label="Cobro IVA"
            defaultChecked={settings.vat.charges}
          />
          <FormField
            label="Tasa de IVA %"
            name="rate"
            inputMode="decimal"
            required
            className="w-24"
            defaultValue={formatPercent(settings.vat.rate)}
          />
        </Section>
      </ActionForm>
    </div>
  );
}
