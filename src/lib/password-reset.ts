import { z } from "zod";

// Password recovery of the panel. Texts from docs/COPY.md §13 (Acceso al
// panel). Errors travel as a query parameter, like the login's, so the forms
// work without JavaScript.

/** Shortest password the panel accepts; Supabase may ask for more. */
export const MIN_PASSWORD_LENGTH = 8;
/** bcrypt, which Supabase Auth uses, only reads the first 72 bytes. */
const MAX_PASSWORD_LENGTH = 72;

export const recoverForm = z.object({ email: z.email() });

export type NewPasswordError = "corta" | "distintas";

/** "Crea tu contraseña nueva": typed twice, at least 8 characters. */
export const newPasswordForm = z
  .object({
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, { message: "corta" satisfies NewPasswordError })
      .max(MAX_PASSWORD_LENGTH, {
        message: "corta" satisfies NewPasswordError,
      }),
    confirmation: z.string(),
  })
  .refine((form) => form.password === form.confirmation, {
    message: "distintas" satisfies NewPasswordError,
    path: ["confirmation"],
  });

/** Messages of the recovery page, by `?error=` or `?enviado=`. */
export const RECOVER_MESSAGES = {
  enviado:
    "Si el correo es de una cuenta del panel, te enviamos un enlace para crear una contraseña nueva. Ábrelo en este mismo navegador.",
  envio: "No pudimos enviar el correo. Inténtalo de nuevo en unos minutos.",
  enlace: "El enlace no es válido o ya venció. Pide uno nuevo.",
} as const;

/** Messages of the new password page, by `?error=`. */
export const NEW_PASSWORD_ERRORS = {
  corta: `La contraseña debe tener entre ${MIN_PASSWORD_LENGTH} y ${MAX_PASSWORD_LENGTH} caracteres.`,
  distintas: "Las contraseñas no coinciden.",
  guardar:
    "No pudimos guardar la contraseña. Prueba con otra o pide un enlace nuevo.",
} as const;

/**
 * The message for a query value, or null. Only known keys show: a made-up
 * `?error=` never puts its own words on the page.
 */
export function messageFor<T extends Record<string, string>>(
  messages: T,
  value: unknown,
): string | null {
  const key = Array.isArray(value) ? value[0] : value;
  return typeof key === "string" && Object.hasOwn(messages, key)
    ? (messages[key as keyof T] ?? null)
    : null;
}

/** The first error of an invalid new password form. */
export function newPasswordError(
  result: z.ZodSafeParseResult<unknown>,
): NewPasswordError | null {
  if (result.success) return null;
  return result.error.issues[0]?.message === "distintas"
    ? "distintas"
    : "corta";
}
