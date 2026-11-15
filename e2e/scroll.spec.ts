import { expect, test, type Page } from "@playwright/test";

/** A key cap on the on-screen keyboard, by the label in its top-left corner. */
const keyCap = (page: Page, label: string) =>
  page.locator("button").filter({ has: page.locator(`span.font-mono:text-is("${label}")`) });

const scrollState = (page: Page) =>
  page.evaluate(() => ({
    y: Math.round(window.scrollY),
    height: document.documentElement.scrollHeight,
  }));

// Keys whose details differ a lot in height: big before/after examples, short text, nothing.
const KEYS = ["d", "y", "p", "q", "w", "x", "c", "j", "F5", "u", "o"];

test("hovering from key to key never moves the page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  // Something selected, so details show both the hovered key and the selection.
  await keyCap(page, "x").first().click();
  // Scrolled down so the keyboard and the details panel are both on screen.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const start = await scrollState(page);
  const keyboard = page.locator(".\\@container").first();
  const top = (await keyboard.boundingBox())!.y;
  expect(start.y).toBeGreaterThan(0);

  for (const label of KEYS) {
    const cap = keyCap(page, label).first();
    const box = (await cap.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(50);
    expect(await scrollState(page), `after hovering ${label}`).toEqual(start);
    // the keyboard stays put under the pointer (no jump to a neighbouring key)
    expect((await keyboard.boundingBox())!.y).toBe(top);
  }
});

test("selecting results from search doesn't resize the page either", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: /Undo/ }).first()).toBeVisible(); // app is up
  const heights = new Set<number>();
  for (const q of ["delete line", "find files", "undo", "inner word", "toggle explorer"]) {
    await page.keyboard.press("Control+k");
    await page.keyboard.press("Control+a");
    await page.keyboard.type(q);
    await page.keyboard.press("Enter");
    await page.mouse.move(1, 1);
    heights.add((await scrollState(page)).height);
  }
  expect([...heights]).toHaveLength(1);
});
