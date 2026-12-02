import Link from "next/link";

import { AuthCard } from "@/components/admin/auth-card";
import { FormField } from "@/components/form/form-field";
import { Button } from "@/components/sitio/button";
import { ADMIN_LOGIN } from "@/lib/admin-access";
import { messageFor, RECOVER_MESSAGES } from "@/lib/password-reset";
import { requestPasswordReset } from "@/server/auth-actions";

// Texts from docs/COPY.md §13 (Acceso al panel).

/** "¿Olvidaste tu contraseña?": open without a session. */
export default async function RecoverPasswordPage({
  searchParams,
}: PageProps<"/admin/recuperar">) {
  const { enviado, error } = await searchParams;
  const sent = enviado === "1";
  const problem = messageFor(RECOVER_MESSAGES, error);

  return (
    <AuthCard title="Recuperar contraseña">
      {sent ? (
        <p role="status">{RECOVER_MESSAGES.enviado}</p>
      ) : (
        <p>
          Escribe el correo de tu cuenta y te enviamos un enlace para crear una
          contraseña nueva.
        </p>
      )}
      {problem && (
        <p role="alert" className="font-medium text-accent">
          {problem}
        </p>
      )}
      {!sent && (
        <form action={requestPasswordReset} className="flex flex-col gap-4">
          <FormField
            label="Correo"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
          <Button type="submit">Enviar enlace</Button>
        </form>
      )}
      <Link href={ADMIN_LOGIN} className="self-start">
        Volver a ingresar
      </Link>
    </AuthCard>
  );
}
