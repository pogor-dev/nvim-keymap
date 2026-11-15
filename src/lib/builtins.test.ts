import { describe, expect, it } from "vitest";
import { BUILTINS, NAMED_BUILTINS } from "./builtins";
import { parseKeys, seqId } from "./keys";

describe("stock Vim keys", () => {
  it("parse to real keys (named and from `:help index`)", () => {
    for (const b of BUILTINS) {
      const keys = parseKeys(b.lhs, [], []);
      expect(keys, b.lhs).not.toBeNull();
      // every token should be a key we can draw (no leftover `<...>` names)
      for (const t of keys!) expect(t.key, b.lhs).not.toMatch(/^[A-Za-z]-|^[a-z]{2,}$/);
    }
  });

  it("has no duplicate hand-named keys per mode", () => {
    const seen = new Set<string>();
    const dupes: string[] = [];
    for (const b of NAMED_BUILTINS) {
      const keys = parseKeys(b.lhs, [], [])!;
      for (const m of b.modes) {
        const id = `${m} ${seqId(keys)}`;
        if (seen.has(id)) dupes.push(id);
        seen.add(id);
      }
    }
    expect(dupes).toEqual([]);
  });

  it("include every key from `:help index`, like the window and z commands", () => {
    const has = (mode: string, lhs: string) =>
      BUILTINS.some((b) => b.lhs === lhs && b.modes.includes(mode as never));
    expect(has("n", "<C-W>f")).toBe(true);
    expect(has("n", "zE")).toBe(true);
    expect(has("c", "<C-U>")).toBe(true);
    expect(has("o", "V")).toBe(true);
  });

  it("cover normal, insert and visual generously", () => {
    const count = (mode: string) => BUILTINS.filter((b) => b.modes.includes(mode as never)).length;
    expect(count("n")).toBeGreaterThan(200);
    expect(count("i")).toBeGreaterThan(50);
    expect(count("v")).toBeGreaterThan(100);
  });
});
