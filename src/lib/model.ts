import { BUILTINS } from "./builtins";
import astronvimPreset from "./presets/astronvim.yaml";
import neovimPreset from "./presets/neovim.yaml";
import { leaderTokens, parseKeys, seqId, tokenId, tokenLabel } from "./keys";
import type { KeyToken, Keymap, Mode, Source } from "./types";
import { stripIcons } from "./utils";

/** AstroNvim's leader keys (`<Space>` and `,`). */
export const DEFAULT_LEADER = " ";
export const DEFAULT_LOCAL_LEADER = ",";

const MODE_KEYS = new Set(["n", "i", "v", "x", "s", "o", "t", "c"]);

/** Expand a Neovim mode string (`""` = nvo, `"!"` = ic, `"nx"`…) into individual modes. */
export function expandModes(m: string): Mode[] {
  if (m === "" || m === " ") return ["n", "v", "o"];
  if (m === "!") return ["i", "c"];
  return m
    .split("")
    .filter((c): c is Mode => MODE_KEYS.has(c))
    .filter((c, i, a) => a.indexOf(c) === i);
}

export interface ModeTab {
  id: string;
  label: string;
  modes: Mode[];
}

export const TABS: ModeTab[] = [
  { id: "n", label: "Normal", modes: ["n"] },
  { id: "i", label: "Insert", modes: ["i"] },
  { id: "x", label: "Visual", modes: ["v", "x"] },
  { id: "c", label: "Command", modes: ["c"] },
];

/** Operator-pending mode: no tab of its own, its motions show as layers after `y`, `d`, `c`…. */
const OPERATOR_PENDING: ModeTab = { id: "o", label: "Operator", modes: ["o"] };

const PRIORITY: Record<Source, number> = { preset: 0, builtin: 1 };

export const SOURCE_LABEL: Record<Source, string> = {
  preset: "default",
  builtin: "vim default",
};

function builtins(): Keymap[] {
  const out: Keymap[] = [];
  const seen = new Set<string>();
  BUILTINS.forEach((b, i) => {
    const keys = parseKeys(b.lhs, [], []);
    if (!keys) return;
    for (const mode of b.modes) {
      // The first (hand-named) entry for a key wins; `v` and `x` both cover Visual mode.
      const id = `${mode === "x" ? "v" : mode} ${seqId(keys)}`;
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({
        id: `builtin:${mode}:${seqId(keys)}:${i}`,
        mode,
        lhs: b.lhs,
        keys,
        desc: b.desc,
        source: "builtin",
        plugin: "neovim",
      });
    }
  });
  return out;
}

interface Preset {
  maps: { mode: string; lhs: string; desc?: string; rhs?: string; plugin?: string }[];
  groups?: { mode: string; lhs: string; desc: string }[];
}

/** Bundled default keymaps (Neovim's own, AstroNvim's) parsed with the active leader. */
function fromPreset(preset: Preset, plugin: string, leader: string, localLeader: string): Keymap[] {
  const lt = leaderTokens(leader);
  const llt = leaderTokens(localLeader);
  const out: Keymap[] = [];
  const push = (mode: string, lhs: string, extra: Partial<Keymap>, i: number) => {
    const keys = parseKeys(lhs, lt, llt);
    if (!keys?.length) return;
    for (const m of expandModes(mode))
      out.push({
        id: `preset:${plugin}:${m}:${seqId(keys)}:${i}`,
        mode: m,
        lhs,
        keys,
        source: "preset",
        plugin,
        ...extra,
      });
  };
  // Neovim labels some defaults only as ":help X-default"; let the stock Vim description show instead.
  const desc = (d?: string) => (d && !d.startsWith(":help ") ? d : undefined);
  preset.maps.forEach((m, i) =>
    push(m.mode, m.lhs, { desc: desc(m.desc), rhs: m.rhs, plugin: m.plugin ?? plugin }, i),
  );
  preset.groups?.forEach((g, i) => push(g.mode, g.lhs, { desc: g.desc, group: true }, 100_000 + i));
  return out;
}

const presets = (leader: string, localLeader: string) => [
  ...fromPreset(astronvimPreset as Preset, "AstroNvim", leader, localLeader),
  ...fromPreset(neovimPreset as Preset, "neovim", leader, localLeader),
];

/** Stock Vim + Neovim + AstroNvim defaults, sorted so higher-priority sources come first. */
export function collectMaps(): Keymap[] {
  const all = [...presets(DEFAULT_LEADER, DEFAULT_LOCAL_LEADER), ...builtins()].sort(
    (a, b) => PRIORITY[a.source] - PRIORITY[b.source],
  );
  // Real mappings like `dd` or `gcc` come first, so they win over the synthesized pairs.
  return [...all, ...operatorMotions(all)];
}

/** Normal-mode operators: after one of these, every motion and text object applies (`yw`, `di(`). */
const OPERATORS: [lhs: string, verb: string][] = [
  ["d", "Delete"],
  ["c", "Change"],
  ["y", "Yank"],
  [">", "Indent"],
  ["<lt>", "Dedent"],
  ["=", "Re-indent"],
  ["gu", "Lowercase"],
  ["gU", "Uppercase"],
  ["g~", "Toggle case"],
  ["g?", "Rot13"],
  ["gq", "Format"],
  ["gw", "Format (keep cursor)"],
  ["zf", "Fold"],
  ["gc", "Comment"],
];

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * The operator-pending layer, like which-key shows after `y`: one entry per operator x motion
 * (every Operator-tab mapping), plus "inside"/"around" groups for text objects.
 */
export function operatorMotions(all: Keymap[]): Keymap[] {
  const motions = mapsForTab(all, OPERATOR_PENDING).filter((m) => !m.group);
  const out: Keymap[] = [];
  for (const [opLhs, verb] of OPERATORS) {
    const op = parseKeys(opLhs, [], [])!;
    const add = (keys: KeyToken[], extra: Partial<Keymap>) =>
      out.push({
        id: `op:${seqId(keys)}`,
        mode: "n",
        lhs: `${opLhs}${extra.lhs ?? ""}`,
        keys,
        source: "builtin",
        plugin: "neovim",
        derived: true,
        operator: opLhs,
        ...extra,
      } as Keymap);
    for (const m of motions)
      add([...op, ...m.keys], {
        lhs: `${opLhs}${m.lhs}`,
        desc: `${verb}: ${lowerFirst(stripIcons(m.desc) || m.lhs)}`,
        plugin: m.plugin,
        source: m.source,
      });
    for (const [k, label] of [
      ["i", "inside"],
      ["a", "around"],
    ] as const)
      add([...op, ...parseKeys(k, [], [])!], { lhs: `${opLhs}${k}`, desc: label, group: true });
  }
  return out;
}

/** Keep one mapping per key sequence for a tab, filling desc/plugin from lower-priority duplicates. */
export function mapsForTab(all: Keymap[], tab: ModeTab): Keymap[] {
  const seen = new Map<string, Keymap>();
  const groups = new Map<string, Keymap>();
  for (const m of all) {
    if (!tab.modes.includes(m.mode)) continue;
    const id = seqId(m.keys);
    const bucket = m.group ? groups : seen;
    const prev = bucket.get(id);
    if (!prev) bucket.set(id, { ...m });
    else {
      prev.desc ??= m.desc;
      prev.plugin ??= m.plugin;
    }
  }
  return [...seen.values(), ...groups.values()];
}

export interface LayerEntry {
  token: KeyToken;
  /** Mappings that end exactly at this key. */
  exact: Keymap[];
  /** which-key group label for this prefix, if any. */
  group?: string;
  /** Number of longer mappings that continue past this key. */
  children: number;
}

export type LayerIndex = Map<string, Map<string, LayerEntry>>;

/** prefix seqId -> (next tokenId -> entry). */
export function buildIndex(maps: Keymap[]): LayerIndex {
  const idx: LayerIndex = new Map();
  for (const m of maps) {
    for (let i = 0; i < m.keys.length; i++) {
      const prefix = seqId(m.keys.slice(0, i));
      const t = m.keys[i]!;
      let layer = idx.get(prefix);
      if (!layer) idx.set(prefix, (layer = new Map()));
      const tid = tokenId(t);
      let e = layer.get(tid);
      if (!e) layer.set(tid, (e = { token: t, exact: [], children: 0 }));
      const last = i === m.keys.length - 1;
      if (last && m.group) e.group = m.desc;
      else if (last) e.exact.push(m);
      else if (!m.group) e.children++;
    }
  }
  return idx;
}

/** Render a key sequence Vim-style, showing the leader as `<Leader>`. */
export function keysLabel(keys: KeyToken[], leader?: KeyToken[]): string {
  const lid = leader?.length === 1 ? tokenId(leader[0]!) : undefined;
  return keys.map((k) => (lid && tokenId(k) === lid ? "<Leader>" : tokenLabel(k))).join("");
}
