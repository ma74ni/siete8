import Link from "next/link";

import { AuthCard } from "@/components/admin/auth-card";
import { FormField } from "@/components/form/form-field";
import { PasswordField } from "@/components/form/password-field";
import { Button } from "@/components/sitio/button";
import { ADMIN_RECOVER, safeAdminPath } from "@/lib/admin-access";
import { signIn } from "@/server/auth-actions";

// Texts from docs/COPY.md §13.

export default async function LoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  const { next, error, motivo } = await searchParams;
  const expired = motivo === "sesion-caducada";
  const failed = error === "credenciales";

  return (
    <AuthCard title="Ingresar al panel">
      {expired && !failed && (
        <p role="status">Tu sesión caducó. Ingresa de nuevo para seguir.</p>
      )}
      {failed && (
        <p role="alert" className="font-medium text-accent">
          El correo o la contraseña no coinciden. Revísalos e inténtalo de
          nuevo.
        </p>
      )}

      <form action={signIn} className="flex flex-col gap-4">
        <input type="hidden" name="next" value={safeAdminPath(next)} />
        <FormField
          label="Correo"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={failed || undefined}
        />
        <PasswordField
          label="Contraseña"
          name="password"
          autoComplete="current-password"
          required
          aria-invalid={failed || undefined}
        />
        <Button type="submit">Ingresar</Button>
      </form>
      <Link href={ADMIN_RECOVER} className="self-start">
        ¿Olvidaste tu contraseña?
      </Link>
    </AuthCard>
  );
}
