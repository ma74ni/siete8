import { createClient } from "@supabase/supabase-js";

import type { Database } from "../src/lib/database.types";
import { localSupabase } from "../scripts/local-supabase.mjs";

/** Ids of real local records to open: the client with most services, etc. */
async function sampleIds() {
  const { url, secretKey } = localSupabase();
  const db = createClient<Database>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  /** The id of the first row of a query, or null; a failed query fails. */
  const idOf = ({
    data,
    error,
  }: {
    data: { id: string }[] | null;
    error: { message: string } | null;
  }) => {
    if (error) throw new Error(error.message);
    return data?.[0]?.id ?? null;
  };

  const { data: services, error } = await db
    .from("client_service")
    .select("id, client_id, client_service_period(id)");
  if (error) throw new Error(error.message);
  const counts = new Map<string, number>();
  for (const row of services ?? []) {
    counts.set(row.client_id, (counts.get(row.client_id) ?? 0) + 1);
  }
  const client =
    [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const clientService =
    services?.find(
      (row) => row.client_id === client && row.client_service_period.length,
    ) ?? null;
  // A lead with proformas (left by the e2e tests) and a volume purchase:
  // older hand-made rows have ids the panel rejects.
  const { data: proformas, error: proformaError } = await db
    .from("proforma")
    .select("lead_id, lead!inner(name)")
    .like("lead.name", "Lead E2E%")
    .order("created_at")
    .limit(1);
  if (proformaError) throw new Error(proformaError.message);
  return {
    client,
    clientService: clientService?.id ?? null,
    period: clientService?.client_service_period[0]?.id ?? null,
    lead: proformas?.[0]?.lead_id ?? null,
    purchase: idOf(
      await db
        .from("purchase")
        .select("id")
        .like("concept", "% (prueba)")
        .order("created_at")
        .limit(1),
    ),
    service: idOf(
      await db
        .from("service")
        .select("id")
        .eq("slug", "firma-electronica")
        .limit(1),
    ),
    project: idOf(
      await db.from("project").select("id").order("created_at").limit(1),
    ),
    post: idOf(await db.from("post").select("id").order("created_at").limit(1)),
    chat: idOf(
      await db.from("chat_session").select("id").order("created_at").limit(1),
    ),
  };
}

/** Every panel screen: its name and address, null when it has no data. */
export async function panelScreens(): Promise<[string, string | null][]> {
  const ids = await sampleIds();
  return [
    ["Hoy", "/admin"],
    ["Servicios", "/admin/servicios"],
    [
      "Servicio: Firma electrónica",
      ids.service && `/admin/servicios/${ids.service}`,
    ],
    ["Proyectos", "/admin/proyectos"],
    ["Proyecto", ids.project && `/admin/proyectos/${ids.project}`],
    ["Proyecto nuevo", "/admin/proyectos/nuevo"],
    ["Blog", "/admin/blog"],
    ["Artículo", ids.post && `/admin/blog/${ids.post}`],
    ["Artículo nuevo", "/admin/blog/nuevo"],
    ["Leads", "/admin/leads"],
    ["Lead con proforma", ids.lead && `/admin/leads/${ids.lead}`],
    ["Lead nuevo", "/admin/leads/nuevo"],
    ["Clientes", "/admin/clientes"],
    [
      "Cliente con más servicios",
      ids.client && `/admin/clientes/${ids.client}`,
    ],
    ["Editar datos", ids.client && `/admin/clientes/${ids.client}/editar`],
    [
      "Agregar servicio",
      ids.client && `/admin/clientes/${ids.client}/servicios/nuevo`,
    ],
    [
      "Servicio del cliente",
      ids.clientService &&
        `/admin/clientes/${ids.client}/servicios/${ids.clientService}`,
    ],
    [
      "Editar servicio",
      ids.clientService &&
        `/admin/clientes/${ids.client}/servicios/${ids.clientService}/editar`,
    ],
    [
      "Período",
      ids.period &&
        `/admin/clientes/${ids.client}/servicios/${ids.clientService}/periodos/${ids.period}`,
    ],
    ["Cliente nuevo", "/admin/clientes/nuevo"],
    ["Importar clientes", "/admin/clientes/importar"],
    ["Por vencer", "/admin/por-vencer"],
    ["Por cobrar", "/admin/por-cobrar"],
    ["Compras", "/admin/compras"],
    ["Compra", ids.purchase && `/admin/compras/${ids.purchase}`],
    ["Compra nueva", "/admin/compras/nueva"],
    ["Ganancias", "/admin/ganancias"],
    ["Asistente", "/admin/asistente"],
    ["Conversación", ids.chat && `/admin/asistente/${ids.chat}`],
    ["Enlaces", "/admin/enlaces"],
    ["Configuración", "/admin/configuracion"],
  ];
}
