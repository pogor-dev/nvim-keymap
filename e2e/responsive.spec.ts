import { expect, test, type Page } from "@playwright/test";

const keyCap = (page: Page, label: string) =>
  page.locator("button").filter({ has: page.locator(`span.font-mono:text-is("${label}")`) });

/** The page itself never scrolls sideways; only the keyboard box may. */
const pageScrollsSideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

const box = async (page: Page, title: string) =>
  (await page
    .locator("section", { has: page.getByRole("heading", { name: title }) })
    .boundingBox())!;

test.describe("phone (375px)", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test("shows the whole main keyboard with tappable keys", async ({ page }) => {
    await page.goto("/");
    expect(await pageScrollsSideways(page)).toBe(false);
    const board = page.getByRole("region", { name: "Keyboard" });
    expect(await board.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    // WCAG 2.5.8: targets 24px apart; keys are taller than wide, like a phone keyboard.
    const [y, u] = await Promise.all(
      ["y", "u"].map(async (k) => (await keyCap(page, k).first().boundingBox())!),
    );
    expect(u.x - y!.x).toBeGreaterThanOrEqual(24);
    expect(u.height).toBeGreaterThanOrEqual(40);
    await expect(keyCap(page, "Esc")).toBeInViewport();
    await expect(keyCap(page, "⏎ Enter")).toBeInViewport();
    // The Ins/Home/arrows cluster is dropped to save room.
    await expect(keyCap(page, "PgUp")).toBeHidden();
  });

  test("on a very narrow screen only the keyboard scrolls sideways, not the page", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    expect(await pageScrollsSideways(page)).toBe(false);
    const board = page.getByRole("region", { name: "Keyboard" });
    expect(await board.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  });

  test("a tapped key's details show right under the keyboard", async ({ page }) => {
    await page.goto("/");
    expect((await box(page, "Details")).y).toBeLessThan((await box(page, "This layer")).y);
    await keyCap(page, "u").first().tap();
    await expect(page.getByTestId("selected-detail")).toContainText("Undo");
    expect(await pageScrollsSideways(page)).toBe(false);
  });

  test("hides hints that need a physical keyboard", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Type on your real keyboard")).toBeHidden();
    await expect(page.getByText("Click Ctrl / Alt / Shift")).toBeHidden();
  });
});

for (const [name, width, height] of [
  ["tablet", 768, 1024],
  ["laptop", 1280, 800],
  ["wide", 1920, 1080],
] as const) {
  test.describe(`${name} (${width}px)`, () => {
    test.use({ viewport: { width, height } });

    test("shows the whole keyboard and both panels side by side", async ({ page }) => {
      await page.goto("/");
      expect(await pageScrollsSideways(page)).toBe(false);
      const board = page.getByRole("region", { name: "Keyboard" });
      expect(await board.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      // Below ~48rem of room the nav cluster gives way to bigger main keys.
      if (width >= 1024) await expect(keyCap(page, "PgUp")).toBeVisible();
      const [list, details] = [await box(page, "This layer"), await box(page, "Details")];
      expect(Math.abs(list.y - details.y)).toBeLessThan(2);
      expect(details.x).toBeGreaterThan(list.x);
    });
  });
}

test.describe("theme", () => {
  test("follows the system light/dark setting", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("the toggle cycles System → Light → Dark and survives a reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    const toggle = page.locator("[data-theme-pref]");
    await expect(toggle).toHaveAttribute("data-theme-pref", "system");
    await toggle.click();
    await expect(toggle).toHaveAttribute("data-theme-pref", "light");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await page.reload();
    // The inline script in index.html applies it before the app loads, so there's no dark flash.
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await toggle.click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await toggle.click();
    await expect(toggle).toHaveAttribute("data-theme-pref", "system");
  });
});

test("keyboard focus is always visible", async ({ page }) => {
  await page.goto("/");
  await keyCap(page, "u").first().focus();
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement!).boxShadow);
  expect(ring).not.toBe("none");
  await page.getByRole("button", { name: /theme/ }).focus();
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).toBe("solid");
});
