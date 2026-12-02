"use server";

import "server-only";

import * as Sentry from "@sentry/nextjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { clientEnv } from "@/env/client";
import {
  ADMIN_AUTH_CONFIRM,
  ADMIN_HOME,
  ADMIN_LOGIN,
  ADMIN_NEW_PASSWORD,
  ADMIN_RECOVER,
  safeAdminPath,
} from "@/lib/admin-access";
import {
  newPasswordError,
  newPasswordForm,
  recoverForm,
} from "@/lib/password-reset";
import { requireAdmin } from "@/server/auth";
import { createSessionClient } from "@/server/supabase/session";

const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

/**
 * Signs in with email and password. The form works without JavaScript: errors
 * come back as a query parameter of the login page.
 */
export async function signIn(formData: FormData): Promise<never> {
  const next = safeAdminPath(formData.get("next"));
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (parsed.success) {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    // The proxy decides where to go next, including the 403 for users
    // without the admin role.
    if (!error) redirect(next);
  }

  const params = new URLSearchParams({ error: "credenciales" });
  if (next !== ADMIN_HOME) params.set("next", next);
  redirect(`${ADMIN_LOGIN}?${params}`);
}

export async function signOut(): Promise<never> {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect(ADMIN_LOGIN);
}

/**
 * "¿Olvidaste tu contraseña?": Supabase emails a link to the confirm route.
 * The page says the same whether the account exists or not, so it never
 * reveals which emails have one. Supabase limits how many emails it sends.
 */
export async function requestPasswordReset(formData: FormData): Promise<never> {
  const parsed = recoverForm.safeParse({ email: formData.get("email") });
  if (!parsed.success) redirect(`${ADMIN_RECOVER}?error=envio`);

  // Server Actions only run when Origin matches the host, so it is the site
  // the person is on (production, a preview or localhost). Supabase still
  // only sends links to its allowed redirect URLs.
  const origin =
    (await headers()).get("origin") ?? clientEnv.NEXT_PUBLIC_SITE_URL;
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    { redirectTo: new URL(ADMIN_AUTH_CONFIRM, origin).toString() },
  );
  if (error) {
    Sentry.captureMessage(`Password reset email failed: ${error.message}`, {
      level: "warning",
      tags: { area: "auth" },
    });
    redirect(`${ADMIN_RECOVER}?error=envio`);
  }
  redirect(`${ADMIN_RECOVER}?enviado=1`);
}

/**
 * "Crea tu contraseña nueva", with the session the recovery link started
 * (or any admin session). Errors come back as `?error=` on the same page.
 */
export async function updatePassword(formData: FormData): Promise<never> {
  await requireAdmin();
  const parsed = newPasswordForm.safeParse({
    password: formData.get("password"),
    confirmation: formData.get("confirmation"),
  });
  const invalid = newPasswordError(parsed);
  if (invalid || !parsed.success) {
    redirect(`${ADMIN_NEW_PASSWORD}?error=${invalid ?? "corta"}`);
  }

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) redirect(`${ADMIN_NEW_PASSWORD}?error=guardar`);
  redirect(`${ADMIN_NEW_PASSWORD}?listo=1`);
}
