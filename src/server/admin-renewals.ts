import "server-only";

import { pausedServices, upcomingCharges } from "@/lib/auto-billing";
import {
  CLIENT_SERVICES_SELECT,
  dueReport,
  dueReportCsvRows,
  PURCHASES_SELECT,
} from "@/lib/renewals";
import { requireAdmin } from "@/server/auth";
import { createSessionClient } from "@/server/supabase/session";

/**
 * Panel reads of "Por vencer" (E11-04). RLS: only admins read these tables.
 * The weekly email builds the same report from the same rows
 * (netlify/functions/weekly-digest.mts).
 */
export async function getDueReport(today: string) {
  await requireAdmin();
  const supabase = await createSessionClient();
  const [services, purchases] = await Promise.all([
    supabase.from("client_service").select(CLIENT_SERVICES_SELECT),
    supabase.from("purchase").select(PURCHASES_SELECT),
  ]);
  const error = services.error ?? purchases.error;
  if (error) throw new Error(`Could not load what is due: ${error.message}`);
  return dueReport(services.data!, purchases.data!, today);
}

/**
 * Automatic charges (E11-08): the ones of the next 30 days for Por cobrar, and
 * the services that stopped charging for Hoy.
 */
export async function getAutomaticCharges(today: string) {
  await requireAdmin();
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("client_service")
    .select(CLIENT_SERVICES_SELECT)
    .eq("auto_bill", true);
  if (error) throw new Error(`Could not load the charges: ${error.message}`);
  return {
    upcoming: upcomingCharges(data, today),
    paused: pausedServices(data),
  };
}

export async function exportDueRows(today: string): Promise<string[][]> {
  return dueReportCsvRows(await getDueReport(today));
}
