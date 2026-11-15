import { beforeAll, describe, expect, it } from "vitest";
import {
  changedLines,
  diffLines,
  countNote,
  exampleFor,
  loadExamples,
  noPreviewReason,
  inRange,
  inSelection,
  type Snapshot,
} from "./examples";
import { collectMaps, mapsForTab, TABS } from "./model";

const maps = collectMaps();
beforeAll(() => loadExamples());
const find = (tab: number, lhs: string) =>
  mapsForTab(maps, TABS[tab]!).find((m) => m.lhs === lhs && !m.group)!;

describe("examples", () => {
  it("has a real before/after for stock keys", () => {
    const dd = exampleFor(find(0, "dd"))!;
    expect(dd.before?.lines).toEqual(["one", "two", "three"]);
    expect(dd.after?.lines).toEqual(["one", "three"]);
    expect(dd.after?.reg).toBe("two\n");
    // visual and text-object keys resolve through their own modes
    expect(exampleFor(find(2, "U"))?.after?.lines).toEqual(["HELLO world"]);
    const iw = maps.find((m) => m.mode === "o" && m.lhs === "iw")!; // operator-pending text object
    expect(exampleFor(iw)?.keys).toBe("diw");
  });

  it("has operator + motion previews with the range they act on", () => {
    const yw = exampleFor(mapsForTab(maps, TABS[0]!).find((m) => m.lhs === "yw")!)!;
    expect(yw).toMatchObject({ derived: true, keys: "yw", motion: "w" });
    expect(yw.range).toEqual({ kind: "v", from: [1, 0], to: [1, 2] });
    expect(yw.after?.reg).toBe("foo");
    // plain motions show what an operator would act on
    expect(exampleFor(find(0, "w"))?.range).toEqual(yw.range);
  });

  it("skips keys that a distro or plugin remapped", () => {
    expect(exampleFor(find(0, "<Leader>e"))).toBeUndefined();
    expect(noPreviewReason(find(0, "<Leader>e"))).toMatch(/AstroNvim code/);
    expect(noPreviewReason(find(0, "<C-w>s"))).toMatch(/windows/);
  });

  it("records AstroNvim and plugin maps that edit text with the keys they run", () => {
    const comment = exampleFor(find(0, "<Leader>/"))!;
    expect(comment).toMatchObject({ plugin: "AstroNvim", keys: "gcc", shown: "<Space>/" });
    expect(comment.after?.lines).toEqual(["// local x = 1"]);
    expect(exampleFor(find(1, "jk"))?.after?.mode).toBe("n");
    // AstroNvim's `j` gets its own example, the stock `j` keeps the stock one
    const js = maps.filter((m) => m.mode === "n" && m.lhs === "j");
    expect(js.map((m) => exampleFor(m)?.keys).sort()).toEqual(["gj", "j"]);
  });

  it("explains what a count does, with a recorded example", () => {
    const k = find(0, "k"); // AstroNvim's k: stock k once a count is given
    expect(countNote(k, exampleFor(k), "10")).toMatch(/^Move up 10 lines/);
    const dd = exampleFor(find(0, "dd"))!;
    expect(dd.count).toMatchObject({ keys: "3dd" });
    expect(dd.count?.after?.lines).toHaveLength(3);
    expect(countNote(find(0, "gx"), exampleFor(find(0, "gx")), "4")).toMatch(/no recorded count/);
    expect(countNote(find(0, "<Leader>e"), undefined, "2")).toMatch(/v:count` \(2\)/);
  });

  it("shows Visual Block editing on several lines at once, and Treesitter selection", () => {
    const visual = (lhs: string) =>
      exampleFor(mapsForTab(maps, TABS[2]!).find((m) => m.lhs === lhs && !m.group)!)!;
    const block = visual("c").more?.[0];
    expect(block?.after?.lines).toEqual(["qux = 1", "qux = 2", "qux = 3"]);
    expect(block?.before?.visual?.kind).toBe("b");
    expect(visual("an").after?.visual?.from).toEqual([1, 11]); // grew to the call `f(a, b)`
  });

  it("diffs lines like git", () => {
    expect(diffLines(["a", "b", "c"], ["a", "c", "d"])).toEqual([
      { op: " ", text: "a" },
      { op: "-", text: "b" },
      { op: " ", text: "c" },
      { op: "+", text: "d" },
    ]);
  });

  it("maps a diff to the lines to highlight on each side", () => {
    const { removed, added } = changedLines(diffLines(["a", "b", "c"], ["a", "c", "d"]));
    expect([...removed]).toEqual([1]);
    expect([...added]).toEqual([2]);
  });

  it("treats linewise ranges as whole lines", () => {
    const r = {
      kind: "V" as const,
      from: [1, 0] as [number, number],
      to: [2, 2147483646] as [number, number],
    };
    expect([inRange(r, 1, 99), inRange(r, 2, 0), inRange(r, 3, 0)]).toEqual([true, true, false]);
  });

  it("knows which cells a visual selection covers", () => {
    const s: Snapshot = {
      lines: ["foo bar baz"],
      cursor: [1, 6],
      mode: "v",
      visual: { kind: "v", from: [1, 4] },
    };
    expect([3, 4, 6, 7].map((c) => inSelection(s, 1, c))).toEqual([false, true, true, false]);
  });
});
