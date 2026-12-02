import { clientSchema, parseEnv, serverSchema } from "../../src/env/schema";
import { createMissingPeriods } from "../../src/lib/create-periods";

/**
 * Every day at 00:10 in Quito (05:10 UTC): creates the periods of the services
 * with "Cobro automático" that start today or were missed (E11-08). Scheduled
 * functions only run on the production deploy. Logs: Netlify > Logs >
 * Functions.
 */
export default async function createPeriods() {
  // Netlify functions run outside Next, so they read process.env here.
  const server = parseEnv(serverSchema.pick({ SUPABASE_SECRET_KEY: true }), {
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
  });
  const client = parseEnv(
    clientSchema.pick({ NEXT_PUBLIC_SUPABASE_URL: true }),
    { NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL },
  );
  const created = await createMissingPeriods({
    supabaseUrl: client.NEXT_PUBLIC_SUPABASE_URL,
    secretKey: server.SUPABASE_SECRET_KEY,
  });
  console.log(`Automatic charges: ${created} periods created.`);
}

export const config = { schedule: "10 5 * * *" };
