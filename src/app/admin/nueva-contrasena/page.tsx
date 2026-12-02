import { AuthCard } from "@/components/admin/auth-card";
import { PasswordField } from "@/components/form/password-field";
import { Button } from "@/components/sitio/button";
import { ADMIN_HOME } from "@/lib/admin-access";
import {
  messageFor,
  MIN_PASSWORD_LENGTH,
  NEW_PASSWORD_ERRORS,
} from "@/lib/password-reset";
import { updatePassword } from "@/server/auth-actions";
import { requireAdmin } from "@/server/auth";

// Texts from docs/COPY.md §13 (Acceso al panel).

/**
 * Where the recovery link lands, already signed in (the proxy asks for an
 * admin session). Saving shows the confirmation with a way into the panel.
 */
export default async function NewPasswordPage({
  searchParams,
}: PageProps<"/admin/nueva-contrasena">) {
  await requireAdmin();
  const { listo, error } = await searchParams;
  const problem = messageFor(NEW_PASSWORD_ERRORS, error);

  if (listo === "1") {
    return (
      <AuthCard title="Contraseña cambiada">
        <p role="status">
          Ya puedes usar tu contraseña nueva la próxima vez que ingreses.
        </p>
        <Button href={ADMIN_HOME} className="self-start">
          Ir al panel
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Crea tu contraseña nueva">
      {problem && (
        <p role="alert" className="font-medium text-accent">
          {problem}
        </p>
      )}
      <form action={updatePassword} className="flex flex-col gap-4">
        <PasswordField
          label="Contraseña nueva"
          name="password"
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          hint={`Al menos ${MIN_PASSWORD_LENGTH} caracteres.`}
          aria-invalid={error === "corta" || undefined}
        />
        <PasswordField
          label="Repite la contraseña"
          name="confirmation"
          autoComplete="new-password"
          required
          aria-invalid={error === "distintas" || undefined}
        />
        <Button type="submit">Guardar contraseña</Button>
      </form>
    </AuthCard>
  );
}
