import Fuse from "fuse.js";
import { keysLabel, SOURCE_LABEL } from "./model";
import type { KeyToken, Keymap } from "./types";

interface Doc {
  map: Keymap;
  keys: string;
  desc: string;
  rhs: string;
  plugin: string;
  mode: string;
}

/** Light synonym expansion so "close tab" also finds "delete buffer" style descriptions. */
const SYNONYMS: Record<string, string[]> = {
  close: ["delete", "quit", "kill"],
  delete: ["close", "remove"],
  find: ["search", "pick", "grep", "telescope"],
  search: ["find", "grep"],
  file: ["buffer", "explorer"],
  files: ["buffers", "explorer"],
  tab: ["buffer"],
  buffer: ["tab"],
  tree: ["explorer", "neo-tree"],
  explorer: ["tree", "neo-tree"],
  comment: ["toggle comment"],
  git: ["hunk", "blame", "lazygit"],
  ai: ["copilot", "claude"],
  copilot: ["ai", "suggestion"],
  rename: ["refactor"],
  error: ["diagnostic"],
  errors: ["diagnostics"],
  terminal: ["toggleterm", "term"],
  save: ["write"],
  split: ["window"],
  jump: ["go to", "goto"],
  definition: ["declaration"],
};

export interface SearchFilters {
  modes?: string[];
  plugin?: string;
  source?: string;
}

/** `m:i p:copilot src:builtin rest of query` */
export function parseQuery(q: string): { text: string; filters: SearchFilters } {
  const filters: SearchFilters = {};
  const rest: string[] = [];
  for (const part of q.trim().split(/\s+/)) {
    const m = /^(m|mode|p|plugin|src|source):(.+)$/i.exec(part);
    if (!m) {
      if (part) rest.push(part);
      continue;
    }
    const [, k, v] = m;
    const key = k!.toLowerCase();
    if (key === "m" || key === "mode") filters.modes = v!.split("");
    else if (key === "p" || key === "plugin") filters.plugin = v!.toLowerCase();
    else filters.source = v!.toLowerCase();
  }
  return { text: rest.join(" "), filters };
}

export function createSearch(maps: Keymap[], leader?: KeyToken[]) {
  // Built on the first query, not at startup: nobody searches before the page has painted.
  let index: { docs: Doc[]; fuse: Fuse<Doc> } | undefined;
  const build = () => {
    const docs: Doc[] = maps.map((map) => ({
      map,
      keys: keysLabel(map.keys, leader) + " " + map.lhs,
      desc: (map.group ? "group " : "") + (map.desc ?? ""),
      rhs: map.rhs ?? "",
      plugin: `${map.plugin ?? ""} ${SOURCE_LABEL[map.source]}`,
      mode: map.mode,
    }));
    const fuse = new Fuse(docs, {
      includeScore: true,
      ignoreLocation: true,
      threshold: 0.38,
      keys: [
        { name: "desc", weight: 0.5 },
        { name: "keys", weight: 0.2 },
        { name: "plugin", weight: 0.2 },
        { name: "rhs", weight: 0.1 },
      ],
    });
    return { docs, fuse };
  };

  return (query: string, limit = 40): Keymap[] => {
    const { docs, fuse } = (index ??= build());
    const { text, filters } = parseQuery(query);
    const pass = (m: Keymap) =>
      (!filters.modes || filters.modes.includes(m.mode)) &&
      (!filters.plugin || (m.plugin ?? "").toLowerCase().includes(filters.plugin)) &&
      (!filters.source ||
        SOURCE_LABEL[m.source].includes(filters.source) ||
        m.source.includes(filters.source));

    if (!text)
      return docs
        .map((d) => d.map)
        .filter(pass)
        .slice(0, limit);

    const words = text.toLowerCase().split(/\s+/);
    const variants = new Set([text]);
    words.forEach((w, i) =>
      SYNONYMS[w]
        ?.filter((s) => s.length > 2)
        .forEach((s) => variants.add([...words.slice(0, i), s, ...words.slice(i + 1)].join(" "))),
    );

    const best = new Map<string, { map: Keymap; score: number }>();
    for (const v of variants) {
      const penalty = v === text ? 0 : 0.15; // prefer literal matches over synonyms
      for (const r of fuse.search(v, { limit: limit * 2 })) {
        const score = (r.score ?? 1) + penalty;
        const prev = best.get(r.item.map.id);
        if (!prev || score < prev.score) best.set(r.item.map.id, { map: r.item.map, score });
      }
    }
    return [...best.values()]
      .filter((r) => pass(r.map))
      .sort((a, b) => a.score - b.score)
      .slice(0, limit)
      .map((r) => r.map);
  };
}
