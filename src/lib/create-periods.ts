/**
 * Creates the periods that automatic charges are missing (E11-08). Runs in
 * netlify/functions/create-periods.mts, outside Next, so it only uses relative
 * imports and gets `fetch` injected (tests pass a fake one).
 */

import { missingPeriods } from "./auto-billing";
import { todayInQuito } from "./days";
import { CLIENT_SERVICES_SELECT, type ClientServiceRow } from "./renewals";

/**
 * Reads the services with the secret key (a system task: there is no admin
 * session) and inserts what is missing in one request. Safe to run twice: the
 * database ignores a period that starts the same day as an existing one.
 */
export async function createMissingPeriods(
  env: { supabaseUrl: string; secretKey: string },
  fetchImpl: typeof fetch = fetch,
  now = new Date(),
): Promise<number> {
  const headers = {
    apikey: env.secretKey,
    Authorization: `Bearer ${env.secretKey}`,
  };
  const query = new URL("/rest/v1/client_service", env.supabaseUrl);
  // supabase-js strips the spaces too; PostgREST does not take them.
  query.searchParams.set("select", CLIENT_SERVICES_SELECT.replace(/\s/g, ""));
  query.searchParams.set("status", "eq.active");
  query.searchParams.set("auto_bill", "is.true");
  const response = await fetchImpl(query, { headers });
  if (!response.ok) {
    throw new Error(`Could not read client_service: HTTP ${response.status}`);
  }
  const services = (await response.json()) as ClientServiceRow[];
  const periods = missingPeriods(services, todayInQuito(now));
  if (periods.length === 0) return 0;

  const target = new URL("/rest/v1/client_service_period", env.supabaseUrl);
  target.searchParams.set("on_conflict", "client_service_id,starts_on");
  target.searchParams.set("select", "id");
  const inserted = await fetchImpl(target, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates,return=representation",
    },
    body: JSON.stringify(periods),
  });
  if (!inserted.ok) {
    throw new Error(`Could not create periods: HTTP ${inserted.status}`);
  }
  return ((await inserted.json()) as unknown[]).length;
}
