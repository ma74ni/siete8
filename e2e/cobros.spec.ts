import { expect, test } from "@playwright/test";

import { localSupabase } from "../scripts/local-supabase.mjs";
import { createMissingPeriods } from "../src/lib/create-periods";
import { addPeriod, formatDay, todayInQuito } from "../src/lib/days";
import { historyRows, openClient, openClientService, unique } from "./panel";

// Automatic charges (E11-08): a monthly service sold 40 days ago is missing
// its second month, which the daily function creates once.

test("charges a monthly service on its own and stops at two unpaid", async ({
  page,
}) => {
  const name = unique("Cliente E2E");
  const start = addPeriod(todayInQuito(), -40, "day");
  const second = addPeriod(start, 1, "month");

  await page.goto("/admin/clientes/nuevo");
  await page.getByLabel("Nombre", { exact: true }).fill(name);
  const first = page.getByRole("group", { name: "Primer servicio" });
  await first
    .getByLabel("Servicio")
    .selectOption({ label: "Facturación electrónica" });
  await first.getByLabel("Unidad").selectOption({ label: "Meses" });
  await first.getByLabel("Fecha de venta").fill(start);
  await first.getByLabel("Desde").fill(start);
  await first.getByLabel("Precio", { exact: true }).fill("13,80");
  await expect(first.getByLabel("Hasta")).toHaveValue(second);
  // A renewal without an end is never due: the form does not let it through.
  await expect(first.getByLabel("Hasta")).toHaveAttribute("required", "");
  await expect(first.getByLabel(/^Cobro automático/)).toBeChecked();
  await page.getByRole("button", { name: "Crear cliente" }).click();
  await page.waitForURL(/\/admin\/clientes\/[0-9a-f-]{36}$/);

  const { url, secretKey } = localSupabase();
  const env = { supabaseUrl: url, secretKey };
  expect(await createMissingPeriods(env)).toBeGreaterThan(0);
  expect(await createMissingPeriods(env)).toBe(0);

  await openClient(page, name);
  await openClientService(page, "Facturación electrónica");
  await expect(historyRows(page)).toHaveCount(2);
  await expect(historyRows(page).first()).toContainText(formatDay(second));
  await expect(page.getByText(/^Cobro automático en pausa/)).toBeVisible();
  await page.getByRole("link", { name: "Editar servicio" }).click();
  await expect(
    page.getByLabel(/^Cobro automático: cada período/),
  ).toBeChecked();

  await page.goto("/admin");
  await expect(
    page
      .getByRole("region", { name: "Cobros en pausa" })
      .getByRole("row", { name: new RegExp(name) }),
  ).toContainText("Debe 2 períodos o más");

  await page.goto("/admin/por-cobrar");
  const owed = page
    .getByRole("region", { name: "Por cobrar" })
    .getByRole("row", { name: new RegExp(name) });
  await expect(owed).toHaveCount(2);
  const upcoming = page
    .getByRole("region", { name: "Próximos cobros" })
    .getByRole("row", { name: new RegExp(name) });
  await expect(upcoming).toHaveCount(0);

  // Paying one month resumes it: the next charge is announced, not owed.
  await owed.first().getByRole("button", { name: "Pagado hoy" }).click();
  await expect(owed).toHaveCount(1);
  await page.reload();
  await expect(upcoming).toContainText("$13,80");
});
