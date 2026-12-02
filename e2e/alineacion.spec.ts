import { expect, type Page, test } from "@playwright/test";

import { panelScreens } from "./screens";

// Fields side by side start at the same height (DESIGN §7.1). A hint under
// only one of them, or a label on two lines, must not push its box up or down.

const WIDTHS = [360, 768, 1024, 1280, 1440];

/** Pairs of boxes that share a row but do not start at the same height. */
async function misaligned(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const boxes = Array.from(
      document.querySelectorAll<HTMLInputElement>(
        'main input:not([type="hidden"], [type="checkbox"], [type="radio"], [type="file"]), main select, main textarea',
      ),
    )
      .filter((element) => element.offsetParent !== null)
      .map((element) => ({
        form: element.form,
        name: element.labels?.[0]?.textContent?.trim() || element.name,
        rect: element.getBoundingClientRect(),
      }));
    return boxes.flatMap((a, index) =>
      boxes
        .slice(index + 1)
        .filter(
          (b) =>
            a.form === b.form &&
            a.rect.top < b.rect.bottom &&
            b.rect.top < a.rect.bottom &&
            Math.abs(a.rect.top - b.rect.top) > 1,
        )
        .map(
          (b) =>
            `${a.name} / ${b.name}: ${Math.round(Math.abs(a.rect.top - b.rect.top))} px`,
        ),
    );
  });
}

/** Shows the fields that start hidden: closed blocks and unchosen services. */
async function openEverything(page: Page) {
  await page.evaluate(() => {
    for (const block of document.querySelectorAll("main details")) {
      block.setAttribute("open", "");
    }
  });
  for (const select of await page
    .locator('main select[name="service_id"]')
    .all()) {
    if ((await select.inputValue()) === "") {
      await select.selectOption({ index: 1 });
    }
  }
}

test("fields in the same row line up on every panel screen", async ({
  page,
}) => {
  test.setTimeout(600_000);
  const problems: string[] = [];
  for (const [name, path] of await panelScreens()) {
    if (!path) continue;
    await page.goto(path, { waitUntil: "networkidle" });
    await openEverything(page);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const pair of await misaligned(page)) {
        problems.push(`${name} (${width} px): ${pair}`);
      }
    }
  }
  expect(problems).toEqual([]);
});
