import type { ReactNode } from "react";

import { Logo } from "@/components/sitio/logo";

/**
 * The centered card of the pages before the panel: the login, "Recuperar
 * contraseña" and "Crea tu contraseña nueva".
 */
export function AuthCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="panel flex min-h-dvh items-center justify-center bg-surface px-5 py-12">
      <div className="flex w-full max-w-[26rem] flex-col gap-6 rounded-control border border-border bg-bg p-8">
        <Logo className="h-10 w-auto self-start" />
        <h1 className="text-h3">{title}</h1>
        {children}
      </div>
    </main>
  );
}
