import { type NextRequest, NextResponse } from "next/server";

import { ADMIN_NEW_PASSWORD, ADMIN_RECOVER } from "@/lib/admin-access";
import { createSessionClient } from "@/server/supabase/session";

/**
 * The link of the password recovery email. Supabase sends a one-time `code`
 * that only works in the browser that asked for it (PKCE): it becomes a
 * session, and the person sets the new password. A used, expired or missing
 * code goes back to "Recuperar contraseña" with a message.
 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(ADMIN_NEW_PASSWORD, request.url));
    }
  }
  return NextResponse.redirect(
    new URL(`${ADMIN_RECOVER}?error=enlace`, request.url),
  );
}
