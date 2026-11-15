import { describe, expect, it } from "vitest";
import { categorize } from "./category";
import { leaderTokens, seqId } from "./keys";
import { buildIndex, collectMaps, mapsForTab, TABS } from "./model";
import { parseKeys, tokenId } from "./keys";
import { createSearch } from "./search";
describe("model", () => {
  const all = collectMaps();
  const normal = mapsForTab(all, TABS[0]!);

  it("builds leader layers", () => {
    const idx = buildIndex(normal);
    const leaderLayer = idx.get(seqId(leaderTokens(" ")))!;
    expect(leaderLayer.get("f")?.group).toMatch(/Find/);
    expect(leaderLayer.get("c")?.exact[0]?.desc).toBe("Close buffer");
  });

  it("categorizes sources", () => {
    const find = (lhs: string) => all.find((m) => m.lhs === lhs && !m.group)!;
    expect(categorize(find("<Leader>ff"))).toBe("distro");
    expect(categorize(find("grn"))).toBe("lsp");
    expect(categorize(all.find((m) => m.source === "builtin")!)).toBe("vim");
  });

  it("searches fuzzily with synonyms and filters", () => {
    const search = createSearch(normal, leaderTokens(" "));
    expect(search("find files")[0]?.lhs).toBe("<Leader>ff");
    expect(search("delete buffer").some((m) => m.desc === "Close buffer")).toBe(true);
    expect(search("m:i jk").map((m) => m.lhs)).toEqual([]); // normal-only list
  });
});

describe("bundled defaults", () => {
  const normal = mapsForTab(collectMaps(), TABS[0]!);
  const insert = mapsForTab(collectMaps(), TABS[1]!);
  const byLhs = (maps: typeof normal, lhs: string) => maps.find((m) => m.lhs === lhs && !m.group);

  it("shows Vim, Neovim and AstroNvim defaults with Space as leader", () => {
    expect(byLhs(normal, "u")?.desc).toBe("Undo");
    expect(byLhs(normal, "<Leader>e")).toMatchObject({
      desc: "Toggle Explorer",
      plugin: "AstroNvim",
    });
    expect(categorize(byLhs(normal, "<Leader>e")!)).toBe("distro");
    expect(byLhs(normal, "<Leader>e")!.keys[0]!.key).toBe("Space");
    const leaderLayer = buildIndex(normal).get("Space")!;
    expect(leaderLayer.get("f")?.group).toMatch(/Find/);
    expect(leaderLayer.size).toBeGreaterThan(20);
  });

  it("includes the docs-only AstroNvim maps (LSP, completion, escape)", () => {
    expect(categorize(byLhs(normal, "gd")!)).toBe("lsp");
    expect(categorize(byLhs(normal, "<Leader>la")!)).toBe("lsp");
    expect(byLhs(normal, "<Leader>fw")?.desc).toMatch(/live grep/i);
    expect(byLhs(insert, "jk")).toMatchObject({ plugin: "better-escape.nvim" });
    expect(categorize(byLhs(insert, "<C-Space>")!)).toBe("plugin");
  });
});

describe("operator-pending layer", () => {
  const normal = mapsForTab(collectMaps(), TABS[0]!);
  const yLayer = buildIndex(normal).get("y")!;

  it("lists every motion and text object after an operator, like which-key", () => {
    expect(yLayer.get("w")?.exact[0]).toMatchObject({ desc: "Yank: next word", derived: true });
    expect(yLayer.get(tokenId(parseKeys("$", [], [])![0]!))?.exact[0]?.desc).toBe(
      "Yank: end of line",
    );
    expect(yLayer.get("i")).toMatchObject({ group: "inside" });
    expect(yLayer.get("a")).toMatchObject({ group: "around" });
    expect(buildIndex(normal).get("y i")?.get("w")?.exact[0]?.desc).toBe("Yank: inner word");
    expect(
      buildIndex(normal)
        .get("d")
        ?.get(tokenId({ key: "i", ctrl: false, alt: false, shift: false, meta: false }))?.children,
    ).toBeGreaterThan(5);
  });

  it("keeps real mappings like yy and doesn't count the synthesized pairs", () => {
    expect(yLayer.get("y")?.exact[0]).toMatchObject({ desc: "Yank line" });
    expect(yLayer.get("y")?.exact[0]?.derived).toBeUndefined();
  });
});
