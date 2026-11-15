import { createSignal } from "solid-js";
import { categorize } from "./category";
import { leaderTokens, parseKeys, seqId } from "./keys";
import { DEFAULT_LEADER, DEFAULT_LOCAL_LEADER } from "./model";
import type { Keymap } from "./types";

/** Editor state captured in Neovim (see scripts/examples/record.ts). Cursor is [line 1-based, col 0-based]. */
export interface Snapshot {
  lines: string[];
  cursor: [number, number];
  /** nvim_get_mode(): n, i, v, V, \x16 (block), R… */
  mode: string;
  visual?: { kind: "v" | "V" | "b"; from: [number, number] };
  /** Unnamed register after the keys, when they changed it. */
  reg?: string;
}

export interface Example {
  explain: string;
  keys?: string;
  /** Keys to show instead of `keys`: an AstroNvim map recorded by pressing what it runs. */
  shown?: string;
  /** The distro/plugin whose map this example is for; stock Vim/Neovim when unset. */
  plugin?: string;
  setup?: string;
  reg?: string;
  before?: Snapshot;
  after?: Snapshot;
  /** What an operator acts on with this motion (from Neovim's `[ and `] marks). */
  range?: Range;
  /** The motion or text object part (`w`, `f(`, `iw`) when the example has a range. */
  motion?: string;
  /** An operator + motion pair (`dw`, `yi(`) rather than a key of its own. */
  derived?: boolean;
  /** What a count does to this key; `{N}` in its explanation stands for the count. */
  count?: Example;
  /** Extra examples, like the same key in Visual Block mode. */
  more?: Example[];
}

const LEADER = leaderTokens(DEFAULT_LEADER);
const LOCAL_LEADER = leaderTokens(DEFAULT_LOCAL_LEADER);

/**
 * "plugin:mode seqId" -> example (plugin empty for stock keys), so `<C-W>d` and `<C-w>d` resolve
 * to the same entry. JSON keys look like `n dw` or `AstroNvim:n <Leader>/`.
 */
function buildIndex(examples: Record<string, Example>): Map<string, Example> {
  const index = new Map<string, Example>();
  for (const [k, ex] of Object.entries(examples)) {
    const sp = k.indexOf(" ");
    const keys = parseKeys(k.slice(sp + 1), LEADER, LOCAL_LEADER);
    const mode = k.slice(0, sp).split(":").pop()!;
    if (keys) index.set(`${ex.plugin ?? ""}:${mode} ${seqId(keys)}`, ex);
  }
  return index;
}

/**
 * The recorded examples (~400 KB) are a separate chunk, fetched the first time a key's details
 * are shown, so they don't weigh on the first paint. Components re-render when it arrives.
 */
const [INDEX, setIndex] = createSignal<Map<string, Example>>();
let loading: Promise<void> | undefined;
/** Whether the examples chunk has arrived (until then, don't claim a key has no preview). */
export const examplesLoaded = () => INDEX() !== undefined;
export function loadExamples(): Promise<void> {
  return (loading ??= import("./examples.json").then((m) =>
    setIndex(buildIndex((m.default as unknown as { examples: Record<string, Example> }).examples)),
  ) as Promise<unknown> as Promise<void>);
}

const isStock = (m: Keymap) => m.source === "builtin" || m.plugin === "neovim";

/** Visual/select maps use the `x` entries; motions in operator-pending/visual fall back to Normal. */
const LOOKUP: Record<string, string[]> = {
  n: ["n"],
  v: ["x", "n"],
  x: ["x", "n"],
  s: ["x"],
  o: ["o", "n"],
  i: ["i"],
  c: ["c"],
  t: ["t"],
};

/** Explanation and before/after example for a stock Vim/Neovim key (not for remapped keys). */
export function exampleFor(m: Keymap): Example | undefined {
  if (m.group) return undefined;
  // A distro or plugin remap does something else than the stock key, so it only gets an example
  // recorded for it (AstroNvim's `<Leader>/`, better-escape's `jk`).
  const index = INDEX();
  if (!index) {
    void loadExamples();
    return undefined;
  }
  const plugin = isStock(m) ? "" : (m.plugin ?? "");
  const id = seqId(m.keys);
  for (const mode of LOOKUP[m.mode] ?? []) {
    const ex = index.get(`${plugin}:${mode} ${id}`);
    if (ex) return ex;
  }
  return undefined;
}

/** Why a key has no before/after preview: it acts on something other than the buffer text. */
export function noPreviewReason(m: Keymap): string {
  const lhs = m.lhs;
  if (categorize(m) === "lsp")
    return "It needs a language server attached to the buffer, so there is no recorded text change to show.";
  if (!isStock(m))
    return `It runs ${m.plugin ?? "plugin"} code (a picker, a panel, git, a terminal, a setting…) rather than editing text, so there is nothing to diff.`;
  if (m.mode === "c") return "It works on the command line, not the buffer text.";
  if (m.mode === "t") return "It works in a terminal buffer, not on text you edit.";
  if (/^<C-[wW]>/.test(lhs)) return "It changes windows, not the text in them.";
  if (/^z/.test(lhs))
    return "It changes folds, scrolling or spelling state: the text stays the same.";
  if (/^(<C-[dufbeyl]>|<PageUp>|<PageDown>|<S-(Up|Down)>)$/i.test(lhs))
    return "It scrolls the view: the text stays the same.";
  if (/^<C-x>/i.test(lhs) || /^<C-[np]>$/i.test(lhs))
    return "It opens a completion menu whose results depend on your files.";
  return "It changes windows, files, tabs or other editor state rather than the text, so there is nothing to diff.";
}

/** The count example with `{N}` filled in, or a generic note when the key has none recorded. */
export function countNote(m: Keymap, ex: Example | undefined, n: string): string {
  const text = ex?.count?.explain;
  if (text) return text.replaceAll("{N}", n);
  if (m.derived)
    return `The motion is repeated ${n} times (the same as putting the count after the operator).`;
  // `:help map-examples`: a count typed before a mapping is as if it were typed before its rhs,
  // so `2<F4>` with `<F4>` → `3w` runs `23w`. Lua and <Cmd> mappings read it as `v:count`.
  if (!isStock(m)) {
    const rhs = m.rhs && !/^<Cmd>|^:/i.test(m.rhs) ? m.rhs : undefined;
    return rhs
      ? `A count before a mapping goes in front of what it runs: this runs \`${n}${rhs}\`.`
      : `A count before a mapping is passed to its code as \`v:count\` (${n}); what it does with it is up to ${m.plugin ?? "the mapping"}.`;
  }
  return `Most commands repeat ${n} times; this one has no recorded count example.`;
}

export const MODE_NAME: Record<string, string> = {
  n: "NORMAL",
  i: "INSERT",
  v: "VISUAL",
  V: "V-LINE",
  "\x16": "V-BLOCK",
  R: "REPLACE",
  no: "OP-PENDING",
};

export type DiffLine = { op: " " | "-" | "+"; text: string };

/** Line diff (LCS), like `git diff` without hunks. Fine for the few lines an example has. */
export function diffLines(a: string[], b: string[]): DiffLine[] {
  const n = a.length;
  const m = b.length;
  const lcs = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      lcs[i]![j] =
        a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ op: " ", text: a[i]! });
      i++;
      j++;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) out.push({ op: "-", text: a[i++]! });
    else out.push({ op: "+", text: b[j++]! });
  }
  while (i < n) out.push({ op: "-", text: a[i++]! });
  while (j < m) out.push({ op: "+", text: b[j++]! });
  return out;
}

/** A span of the buffer: charwise (inclusive), linewise or blockwise. Positions are [line, col]. */
export interface Range {
  kind: "v" | "V" | "b";
  from: [number, number];
  to: [number, number];
}

/** Is (line, col) inside the range? */
export function inRange(r: Range, line: number, col: number): boolean {
  const [start, end] =
    r.from[0] < r.to[0] || (r.from[0] === r.to[0] && r.from[1] <= r.to[1])
      ? [r.from, r.to]
      : [r.to, r.from];
  if (line < start[0] || line > end[0]) return false;
  if (r.kind === "V") return true;
  if (r.kind === "b") {
    const [c1, c2] = r.from[1] <= r.to[1] ? [r.from[1], r.to[1]] : [r.to[1], r.from[1]];
    return col >= c1 && col <= c2;
  }
  if (line === start[0] && col < start[1]) return false;
  if (line === end[0] && col > end[1]) return false;
  return true;
}

/** Is (line, col) inside the snapshot's visual selection? */
export function inSelection(s: Snapshot, line: number, col: number): boolean {
  return !!s.visual && inRange({ ...s.visual, to: s.cursor }, line, col);
}

/** 0-based line indexes removed from the before buffer and added to the after buffer. */
export function changedLines(diff: DiffLine[]): { removed: Set<number>; added: Set<number> } {
  const removed = new Set<number>();
  const added = new Set<number>();
  let a = 0;
  let b = 0;
  for (const d of diff) {
    if (d.op === "-") removed.add(a++);
    else if (d.op === "+") added.add(b++);
    else {
      a++;
      b++;
    }
  }
  return { removed, added };
}

export type CursorShape = "block" | "bar" | "underline";

/** Cursor shape Neovim uses in a mode. */
export const cursorShape = (mode: string): CursorShape =>
  mode.startsWith("i") ? "bar" : mode.startsWith("R") ? "underline" : "block";

export const isVisualMode = (mode: string) => mode === "v" || mode === "V" || mode === "\x16";
