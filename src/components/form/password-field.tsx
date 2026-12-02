"use client";

import { type ComponentProps, useState } from "react";

import {
  describedBy,
  FieldError,
  Hint,
  Input,
  Label,
} from "@/components/form/controls";
import { cx } from "@/lib/cx";

// Texts from docs/COPY.md §13 (Acceso al panel).

/**
 * Labeled password box with an eye button that shows or hides what was typed
 * (DESIGN §7). The button is a toggle: its name stays "Mostrar contraseña"
 * and `aria-pressed` says whether the password is visible. It sits inside the
 * box, 48 px square, so the field keeps its size.
 */
export function PasswordField({
  label,
  name,
  id = `field-${name}`,
  hint,
  error,
  className,
  ...rest
}: {
  label: string;
  name: string;
  id?: string;
  hint?: string;
  error?: string;
} & Omit<ComponentProps<"input">, "type" | "name" | "id">) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          {...rest}
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          aria-describedby={describedBy(id, hint, error)}
          aria-invalid={error ? true : rest["aria-invalid"]}
          className="pr-12"
        />
        <button
          type="button"
          aria-label="Mostrar contraseña"
          aria-pressed={visible}
          aria-controls={id}
          onClick={() => setVisible((current) => !current)}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-control text-fg"
        >
          <EyeIcon crossed={visible} />
        </button>
      </div>
      {hint && <Hint id={id}>{hint}</Hint>}
      {error && <FieldError id={id}>{error}</FieldError>}
    </div>
  );
}

/** An open eye; crossed out while the password is visible. Decorative. */
function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {crossed && <path d="M4 4l16 16" />}
    </svg>
  );
}
