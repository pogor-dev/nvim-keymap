import { createMemo } from "solid-js";
import { categorize, type Category } from "~/lib/category";
import { tokenId, tokenLabel } from "~/lib/keys";
import { keysLabel, mapsForTab, type LayerEntry } from "~/lib/model";
import type { KeyToken } from "~/lib/types";
import { app, type Mods } from "~/store";

const MOD_NAMES = ["ctrl", "alt", "shift", "meta"] as const;

/** Breadcrumb path: which prefix keys are the leader, and which modifier layers are on. */
export function useBreadcrumb() {
  const { state } = app;
  const leaderId = () => (state.leader().length === 1 ? tokenId(state.leader()[0]!) : "");
  return {
    isLeader: (t: KeyToken, depth: number) => depth === 0 && tokenId(t) === leaderId(),
    activeMods: (): (keyof Mods)[] => MOD_NAMES.filter((m) => state.mods[m]),
  };
}

/** The current layer's keys: prefixes first, then alphabetically. */
export function useLayerEntries() {
  const { state } = app;
  return createMemo(() =>
    [...state.layer().values()].sort((a, b) => {
      const order = (e: LayerEntry) => (e.children > 0 ? 0 : 1);
      return order(a) - order(b) || tokenLabel(a.token).localeCompare(tokenLabel(b.token));
    }),
  );
}

/** The layer entry under the mouse, with its full key path for display. */
export function useHoveredEntry() {
  const { state } = app;
  const entry = createMemo(() => {
    const id = state.hoverId();
    return id ? state.layer().get(id) : undefined;
  });
  return {
    entry,
    path: () => {
      const e = entry();
      return e ? keysLabel([...state.prefix(), e.token], state.leader()) : "";
    },
    /** The selected mapping, unless it's already shown as part of the hovered key. */
    selectedElsewhere: () => {
      const s = state.selected();
      return s && !entry()?.exact.some((m) => m.id === s.id) ? s : undefined;
    },
  };
}

/** Mappings per category in the current tab (ignoring the legend's hidden filter). */
export function useCategoryCounts() {
  const { state } = app;
  return createMemo(() => {
    const out: Record<Category, number> = { vim: 0, distro: 0, plugin: 0, lsp: 0 };
    for (const m of mapsForTab(state.all(), state.tab()))
      if (!m.group && !m.derived) out[categorize(m)]++;
    return out;
  });
}
