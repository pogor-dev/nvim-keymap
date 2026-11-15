import { expect, test, type Page } from "@playwright/test";

/** A key cap on the on-screen keyboard, by the label in its top-left corner. */
const keyCap = (page: Page, label: string) =>
  page.locator("button").filter({ has: page.locator(`span.font-mono:text-is("${label}")`) });

/** A category chip in the color legend. */
const legend = (page: Page, name: string) =>
  page.locator("button[aria-pressed]", { hasText: name });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  // The app renders a task after load and the real keys fill in a task later; keys typed before
  // then have no listener yet. Wait for a real key so typing in a test never races the startup.
  await expect(keyCap(page, "u")).toContainText("Undo");
});

test("shows Vim, Neovim and AstroNvim defaults with nothing loaded", async ({ page }) => {
  await expect(page.getByTestId("sources")).toContainText("Neovim 0.12 + AstroNvim v6 defaults");
  await expect(page.getByTestId("sources")).toContainText("leader Space");
  await expect(keyCap(page, "u")).toContainText("Undo");
  await expect(keyCap(page, "j")).toContainText(/down/i);
  await expect(page.getByRole("button", { name: /Pick config folder|Change folder/ })).toHaveCount(
    0,
  );

  // leader layer, then the `f` prefix via the real keyboard
  await keyCap(page, "Space").click();
  await expect(keyCap(page, "e")).toContainText("Toggle Explorer");
  await expect(keyCap(page, "w")).toContainText("Save");
  await page.keyboard.press("f");
  await expect(keyCap(page, "f")).toContainText("Find files");
  await expect(keyCap(page, "w")).toContainText(/live grep/i);
  await page.keyboard.press("Escape");
  await page.keyboard.press("l");
  await expect(keyCap(page, "a")).toContainText(/code action/i);
  await expect(legend(page, "LSP")).not.toContainText(/\b0\b/);
});

test("insert mode shows completion and jk escape", async ({ page }) => {
  await page.getByRole("radio", { name: /^Insert/ }).click();
  await expect(keyCap(page, "j")).toContainText("+");
  await page.keyboard.press("j");
  await expect(keyCap(page, "k")).toContainText("Escape insert mode");
});

test("fuzzy search jumps to a keymap", async ({ page }) => {
  await page.keyboard.press("Control+k");
  await page.keyboard.type("undo");
  await expect(page.getByRole("button", { name: /Undo/ }).first()).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Details" })).toBeVisible();
  await expect(page.locator("section", { hasText: "Details" })).toContainText("Undo");
});

test("explains a key with a before/after example and a diff", async ({ page }) => {
  await page.keyboard.press("Control+k");
  await page.keyboard.type("delete line");
  await page.keyboard.press("Enter");
  const example = page.getByTestId("example");
  await expect(example).toContainText("Delete the whole line");
  await expect(example.getByTestId("example-pane").first()).toContainText("two");
  await expect(example.getByTestId("example-pane").last()).not.toContainText("two");
  await expect(example.getByTestId("example-diff")).toContainText("- two");
});

test("an operator opens the motions layer (y → w)", async ({ page }) => {
  await page.keyboard.press("y");
  await expect(keyCap(page, "w")).toContainText("Next word");
  await expect(keyCap(page, "i")).toContainText("inside");
  await page.keyboard.press("i");
  await expect(keyCap(page, "w")).toContainText("Inner word");
});

test("an operator + motion shows the text it acts on", async ({ page }) => {
  await page.keyboard.press("d");
  await keyCap(page, "w").click();
  const example = page.getByTestId("example");
  await expect(example).toContainText("Delete the text that w covers");
  await expect(example.getByTestId("example-range")).toContainText("the text dw acts on");
  await expect(example.getByTestId("example-diff")).toContainText("- foo.bar baz");
  await expect(example.getByTestId("example-diff")).toContainText("+ .bar baz");
});

test("holding Super never sticks a modifier layer on", async ({ page }) => {
  await page.keyboard.down("Meta"); // the desktop usually eats the key-up
  await page.keyboard.press("Meta+Tab");
  await expect(page.getByText(/Showing\s*meta/)).toHaveCount(0);
  await page.keyboard.down("Control");
  await expect(page.getByText(/Showing\s*ctrl/)).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("blur"))); // e.g. Alt+Tab away
  await expect(page.getByText(/Showing\s*ctrl/)).toHaveCount(0);
});

test("typing a count like 10k explains it with a recorded example", async ({ page }) => {
  await page.keyboard.type("10");
  await expect(page.getByTestId("count")).toContainText("10");
  await page.keyboard.press("k");
  const count = page.getByTestId("count-example");
  await expect(count).toContainText("10k");
  await expect(count).toContainText("Move up 10 lines");
  await expect(count.getByTestId("example-pane")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("count")).toHaveCount(0);
});

test("a count after an operator (y2w) shows the counted motion", async ({ page }) => {
  await page.keyboard.press("y");
  await page.keyboard.press("2");
  await expect(page.getByTestId("count")).toContainText("2");
  await page.keyboard.press("w");
  const count = page.getByTestId("count-example");
  await expect(count).toContainText("y2w");
  await expect(count).toContainText("move forward 2 words");
  await expect(count.getByTestId("example-range")).toContainText("y3w");
  await page.keyboard.press("Escape"); // drops the count first, then leaves the y layer
  await expect(page.getByTestId("count")).toHaveCount(0);
});

test("modifier keys show how many mappings they unlock", async ({ page }) => {
  const ctrl = page.locator("[data-mod-count]", { hasText: "Ctrl" }).first();
  await expect(ctrl).toContainText(/\+\d+/);
  expect(Number(await ctrl.getAttribute("data-mod-count"))).toBeGreaterThan(10);
});

test("a clicked key stays pinned in Details while hovering others", async ({ page }) => {
  await keyCap(page, "x").first().click();
  const pinned = page.getByTestId("selected-detail");
  await expect(pinned).toContainText("Delete char");
  await keyCap(page, "w").first().hover();
  await expect(pinned).toContainText("Delete char"); // still the clicked key
  await expect(page.getByTestId("hover-preview")).toContainText("Next word");
  await page.getByRole("button", { name: "Unpin ✕" }).click();
  await expect(pinned).toHaveCount(0);
});

test("view preferences survive a reload (localStorage)", async ({ page }) => {
  await page.getByRole("radio", { name: /^Insert/ }).click();
  await legend(page, "Plugin").click();
  await page.reload();
  await expect(page.getByRole("radio", { name: /^Insert \d/ })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(legend(page, "Plugin")).toHaveAttribute("aria-pressed", "false");
});

test("legend chips hide a category from the keyboard", async ({ page }) => {
  await keyCap(page, "Space").click();
  await expect(keyCap(page, "e")).toContainText("Toggle Explorer");
  await legend(page, "AstroNvim").click();
  await expect(keyCap(page, "e")).not.toContainText("Toggle Explorer");
});

test("privacy page and offline guarantee", async ({ page }) => {
  await page.getByRole("link", { name: "Privacy" }).click();
  await expect(page.getByRole("heading", { name: "Privacy & disclaimer" })).toBeVisible();
  await expect(page.getByText("AI-generated, use at your own risk")).toBeVisible();

  const blocked = await page.evaluate(async () => {
    try {
      await fetch("https://example.com/");
      return false;
    } catch {
      return true;
    }
  });
  expect(blocked).toBe(true);

  await page.getByRole("link", { name: /Back to the keyboard/ }).click();
  await expect(keyCap(page, "u")).toBeVisible();
});

/** Switch to a mode tab by its label (the tab also shows its key count). */
const tab = (page: Page, label: string) =>
  page.getByRole("radio", { name: new RegExp(`^${label} \\d`) });

test("only the Normal, Insert, Visual and Command tabs are shown", async ({ page }) => {
  for (const label of ["Normal", "Insert", "Visual", "Command"])
    await expect(tab(page, label)).toBeVisible();
  await expect(page.getByRole("radio", { name: /^(Operator|Select|Terminal) \d/ })).toHaveCount(0);
});

test("visual mode: text objects, Block-mode variants and Git hunks", async ({ page }) => {
  await tab(page, "Visual").click();
  await keyCap(page, "c").first().click();
  const detail = page.getByTestId("selected-detail");
  await expect(detail.getByTestId("example-more").first()).toContainText("Block mode");

  await page.keyboard.press("i");
  await expect(keyCap(page, "w")).toContainText("Inner word");
  await expect(keyCap(page, "g")).toContainText(/Git hunk/i); // AstroNvim's gitsigns `ig`
  await keyCap(page, "w").click();
  await expect(page.getByTestId("example").first().getByTestId("example-pane")).toHaveCount(2);
});

test("command-line mode lists its keys", async ({ page }) => {
  await tab(page, "Command").click();
  await page.keyboard.down("Control");
  await expect(keyCap(page, "r")).toContainText(/register/i);
  await expect(keyCap(page, "w")).toContainText(/delete the word/i);
  await page.keyboard.up("Control");
});

test("Ctrl layer: <C-J> is AstroNvim's split move, not Enter", async ({ page }) => {
  await expect(keyCap(page, "⏎ Enter")).not.toContainText(/below split/i);
  await page.keyboard.down("Control");
  await expect(page.getByText(/Showing\s*ctrl/)).toBeVisible();
  await expect(keyCap(page, "j")).toContainText(/below split/i);
  await expect(keyCap(page, "h")).toContainText(/left split/i);
  await page.keyboard.up("Control");
  await expect(page.getByText(/Showing\s*ctrl/)).toHaveCount(0);
});

test("Shift layer shows the capital keys", async ({ page }) => {
  await page.keyboard.down("Shift");
  await expect(page.getByText(/Showing\s*shift/)).toBeVisible();
  await expect(keyCap(page, "G")).toContainText(/last line/i);
  await page.keyboard.up("Shift");
});

test("breadcrumb walks into prefixes and back out", async ({ page }) => {
  await page.keyboard.press("g");
  await expect(keyCap(page, "g")).toContainText(/first line/i);
  await page.keyboard.press("c");
  await expect(keyCap(page, "c")).toContainText(/comment/i);
  await page.keyboard.press("Backspace");
  await expect(keyCap(page, "g")).toContainText(/first line/i);
  await page.getByRole("button", { name: /^Normal$/ }).click(); // the crumb, back to the root
  await expect(keyCap(page, "u")).toContainText("Undo");
});

test("the on-screen Esc and Backspace keys step back out of a layer, like the real ones", async ({
  page,
}) => {
  await keyCap(page, "y").click();
  await expect(keyCap(page, "u")).not.toContainText("Undo");
  await keyCap(page, "Esc").click();
  await expect(keyCap(page, "u")).toContainText("Undo");
  await keyCap(page, "g").click();
  await keyCap(page, "⌫ Bksp").click();
  await expect(keyCap(page, "u")).toContainText("Undo");
});

test("the layer list mirrors the keyboard and selects on click", async ({ page }) => {
  await keyCap(page, "Space").click();
  const list = page.locator("section", { hasText: "This layer" });
  await expect(list).toContainText(/\d+ keys/);
  await list.getByRole("button", { name: /e Toggle Explorer/ }).click();
  await expect(page.getByTestId("selected-detail")).toContainText("Toggle Explorer");
  await expect(page.getByTestId("no-preview")).toContainText("AstroNvim");
});

test("AstroNvim's ]t overrides Neovim's tag jump; Neovim's ]<C-T> stays", async ({ page }) => {
  await page.keyboard.press("]");
  await expect(keyCap(page, "t")).toContainText(/next tab/i);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  await page.keyboard.type(":ptnext");
  await page.keyboard.press("Enter");
  const detail = page.getByTestId("selected-detail");
  await expect(detail).toContainText("]<C-T>");
  await expect(detail.getByTestId("no-preview")).toBeVisible();
});

test("a key that is also a prefix gets a diagonal purple corner", async ({ page }) => {
  const q = keyCap(page, "q").first();
  await expect(q).toContainText("+");
  const bg = await q.evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(bg).toContain("linear-gradient(to right bottom");
});

test("mode tabs are a radio group: arrow keys move the choice", async ({ page }) => {
  const group = page.getByRole("radiogroup", { name: "Mode" });
  await expect(group.getByRole("radio", { checked: true })).toHaveText(/^Normal/);
  await group.getByRole("radio", { checked: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(group.getByRole("radio", { checked: true })).toHaveText(/^Insert/);
  await expect(group.getByRole("radio", { checked: true })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(group.getByRole("radio", { checked: true })).toHaveText(/^Normal/);
});

test("the recorded examples load only when a key's details are opened", async ({ page }) => {
  const chunks: string[] = [];
  page.on("request", (r) => chunks.push(r.url()));
  await page.goto("/");
  await expect(keyCap(page, "u").first()).toContainText("Undo");
  expect(chunks.some((u) => /examples-[\w-]+\.js/.test(u))).toBe(false);
  await keyCap(page, "x").first().click();
  await expect(page.getByTestId("example").first().getByTestId("example-pane")).toHaveCount(2);
  expect(chunks.some((u) => /examples-[\w-]+\.js/.test(u))).toBe(true);
});

test("stores nothing in IndexedDB", async ({ page }) => {
  await page.getByRole("button", { name: /^u\b/ }).first().click();
  expect(await page.evaluate(async () => (await indexedDB.databases()).length)).toBe(0);
});
