import { mkdirSync, writeFileSync } from "node:fs";

import { type Page, test } from "@playwright/test";

import { panelScreens } from "./screens";

// Measures every panel screen with the volume data loaded (E14-01), so the
// redesign is judged by numbers: height, open forms, save buttons, fields and
// sideways scroll on a phone. Not part of `pnpm e2e`: run `pnpm e2e:medir`
// after `pnpm db:seed:volumen`. The table lands in test-results/.

test.skip(!process.env.E2E_MEDIR, "Only with pnpm e2e:medir.");

type Measure = {
  height: number;
  forms: number;
  saveButtons: number;
  fields: number;
  sideways: boolean;
  /** On a phone, the outermost element that sticks out sideways. */
  culprit: string;
};

/** What is on screen now: only visible forms, buttons and fields count. */
async function measure(page: Page): Promise<Measure> {
  return page.evaluate(() => {
    const visible = (element: Element) =>
      (element as HTMLElement).offsetParent !== null;
    const all = (selector: string) =>
      Array.from(document.querySelectorAll(selector)).filter(visible);
    return {
      height: document.documentElement.scrollHeight,
      forms: all("main form").length,
      saveButtons: all('main form button[type="submit"]').length,
      fields: all('main input:not([type="hidden"]), main select, main textarea')
        .length,
      sideways:
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
      culprit: (() => {
        const width = document.documentElement.clientWidth;
        // The outermost element wider than the screen whose parent is not,
        // skipping what a scrolling box inside the screen clips (a table
        // inside DataTable's region).
        const clipped = (element: Element) => {
          for (let box = element.parentElement; box; box = box.parentElement) {
            if (
              getComputedStyle(box).overflowX !== "visible" &&
              box.getBoundingClientRect().right <= width + 1
            ) {
              return true;
            }
          }
          return false;
        };
        const outside = Array.from(document.querySelectorAll("body *")).find(
          (element) =>
            element.getBoundingClientRect().right > width + 1 &&
            (element.parentElement?.getBoundingClientRect().right ?? 0) <=
              width + 1 &&
            !clipped(element),
        );
        if (!outside) return "";
        const label =
          outside.getAttribute("aria-label") ??
          outside.textContent?.trim().slice(0, 40) ??
          "";
        const classes = String(outside.className).slice(0, 50);
        return `<${outside.tagName.toLowerCase()} class="${classes}"> ${label}`;
      })(),
    };
  });
}

test("@medicion every panel screen", async ({ page }) => {
  test.setTimeout(600_000);
  const screens = await panelScreens();

  const rows: string[] = [];
  for (const [name, path] of screens) {
    if (!path) {
      rows.push(`| ${name} | (sin datos) | | | | | |`);
      continue;
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    const desktop = await measure(page);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.reload();
    const phone = await measure(page);
    rows.push(
      `| ${name} | ${desktop.height} | ${phone.height} | ${desktop.forms} | ${desktop.saveButtons} | ${desktop.fields} | ${phone.sideways ? `sí: ${phone.culprit || "ningún elemento visible; algo con posición absoluta escapa de un recorte"}` : "no"} |`,
    );
  }

  const table = [
    "| Pantalla | Alto 1440 (px) | Alto 360 (px) | Formularios | Botones de enviar | Campos | Desborde a 360 |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...rows,
  ].join("\n");
  mkdirSync("test-results", { recursive: true });
  writeFileSync("test-results/medicion-panel.md", `${table}\n`);
  console.log(`\n${table}\n`);
});
