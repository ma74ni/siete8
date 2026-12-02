import { expect, type Page, test } from "@playwright/test";

import { localSupabase } from "../scripts/local-supabase.mjs";

// Password recovery against the local Supabase: the email lands in its mail
// catcher (Mailpit), the test follows the link, sets a temporary password
// and puts the original back so the other tests can still sign in.

test.use({ storageState: { cookies: [], origins: [] } });

const email = process.env.E2E_ADMIN_EMAIL ?? "";
const password = process.env.E2E_ADMIN_PASSWORD ?? "";
const { mailUrl } = localSupabase();

type MailSummary = { ID: string; To: { Address: string }[] };

/** The link of the newest recovery email sent to `to`. */
async function recoveryLink(to: string): Promise<string> {
  let link = "";
  await expect
    .poll(
      async () => {
        const list = (await (
          await fetch(`${mailUrl}/api/v1/messages?limit=20`)
        ).json()) as { messages: MailSummary[] };
        const message = list.messages.find((candidate) =>
          candidate.To.some((recipient) => recipient.Address === to),
        );
        if (!message) return "";
        const body = (await (
          await fetch(`${mailUrl}/api/v1/message/${message.ID}`)
        ).json()) as { Text: string };
        link = /https?:\/\/\S+\/verify\?\S+/.exec(body.Text)?.[0] ?? "";
        return link;
      },
      { timeout: 20_000 },
    )
    .not.toBe("");
  return link;
}

async function setPassword(page: Page, value: string, confirmation = value) {
  await page.getByLabel("Contraseña nueva", { exact: true }).fill(value);
  await page
    .getByLabel("Repite la contraseña", { exact: true })
    .fill(confirmation);
  await page.getByRole("button", { name: "Guardar contraseña" }).click();
}

test("recovers the password with the emailed link", async ({ page }) => {
  expect(email && password && mailUrl).toBeTruthy();
  await fetch(`${mailUrl}/api/v1/messages`, { method: "DELETE" });

  await page.goto("/admin/login");
  await page.getByRole("link", { name: "¿Olvidaste tu contraseña?" }).click();
  await expect(page).toHaveURL(/\/admin\/recuperar$/);
  await page.getByLabel("Correo").fill(email);
  await page.getByRole("button", { name: "Enviar enlace" }).click();
  await expect(
    page.getByText(/^Si el correo es de una cuenta del panel/),
  ).toBeVisible();

  await page.goto(await recoveryLink(email));
  await expect(page).toHaveURL(/\/admin\/nueva-contrasena$/);
  await expect(
    page.getByRole("heading", { name: "Crea tu contraseña nueva" }),
  ).toBeVisible();

  // The eye shows what was typed.
  const box = page.getByLabel("Contraseña nueva", { exact: true });
  await box.fill("se-ve-o-no");
  await expect(box).toHaveAttribute("type", "password");
  await page
    .getByRole("button", { name: "Mostrar contraseña" })
    .first()
    .click();
  await expect(box).toHaveAttribute("type", "text");

  await setPassword(page, "Temporal-E2E-1", "Temporal-E2E-2");
  await expect(page.getByText("Las contraseñas no coinciden.")).toBeVisible();

  await setPassword(page, "Temporal-E2E-1");
  await expect(
    page.getByRole("heading", { name: "Contraseña cambiada" }),
  ).toBeVisible();

  // Back to the original password, from the same signed-in session.
  await page.goto("/admin/nueva-contrasena");
  await setPassword(page, password);
  await expect(
    page.getByRole("heading", { name: "Contraseña cambiada" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Ir al panel" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Hoy" }),
  ).toBeVisible();
});

test("says when the link is used or expired", async ({ page }) => {
  await page.goto("/admin/auth/confirmar?code=no-sirve");
  await expect(page).toHaveURL(/\/admin\/recuperar\?error=enlace$/);
  await expect(
    page.getByText("El enlace no es válido o ya venció. Pide uno nuevo."),
  ).toBeVisible();
});

test("asks for a session before setting a new password", async ({ page }) => {
  await page.goto("/admin/nueva-contrasena");
  await expect(page).toHaveURL(
    /\/admin\/login\?next=%2Fadmin%2Fnueva-contrasena$/,
  );
});
