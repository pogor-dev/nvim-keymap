import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * axe-core accessibility audit (WCAG 2.2 A/AA, including colour contrast) of the main states of
 * the page. Runs in every project, so both themes are checked on desktop, tablet and phone.
 */
const audit = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  // Short, readable failure: rule, impact and the first offending elements.
  expect(
    violations.map((v) => ({
      rule: v.id,
      impact: v.impact,
      nodes: v.nodes
        .slice(0, 3)
        .map(
          (n) =>
            n.target.join(" ") + " :: " + (n.failureSummary ?? "").split("\n").slice(1, 2).join(""),
        ),
    })),
  ).toEqual([]);
};

// Settled colours only: axe would otherwise sample a key halfway through its colour transition.
test.use({ reducedMotion: "reduce" });

const keyCap = (page: Page, label: string) =>
  page.locator("button").filter({ has: page.locator(`span.font-mono:text-is("${label}")`) });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(keyCap(page, "u").first()).toContainText("Undo");
});

test("home page", async ({ page }) => {
  await audit(page);
});

test("a key's details with its example and diff", async ({ page }) => {
  await keyCap(page, "x").first().click();
  await expect(page.getByTestId("example").first().getByTestId("example-pane")).toHaveCount(2);
  await audit(page);
});

test("the leader layer and a modifier layer", async ({ page }) => {
  await keyCap(page, "Space").first().click();
  await expect(keyCap(page, "e").first()).toContainText("Toggle Explorer");
  await audit(page);
  await page.getByRole("button", { name: /^Ctrl/ }).first().click();
  await audit(page);
});

test("every mode tab", async ({ page }) => {
  for (const mode of ["Insert", "Visual", "Command"]) {
    await page.getByRole("radio", { name: new RegExp(`^${mode} \\d`) }).click();
    await audit(page);
  }
});

test("search results", async ({ page }) => {
  await page
    .getByRole("combobox")
    .or(page.getByPlaceholder(/Search keymaps/))
    .first()
    .click();
  await page.keyboard.type("delete");
  await audit(page);
});

test("privacy page", async ({ page }) => {
  await page.getByRole("link", { name: "Privacy" }).click();
  await audit(page);
});
