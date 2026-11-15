import { createMemo, createRoot, type Accessor } from "solid-js";
import type { Mods } from "~/store";
import { app } from "~/store";

const MODS: (keyof Mods)[] = ["ctrl", "alt", "shift", "meta"];

let shared: Accessor<Record<keyof Mods, number>> | undefined;

/**
 * How many mappings in the current layer need a modifier key held, on top of the ones already
 * active: Ctrl shows the `<C-…>` keys, Ctrl with Shift held shows `<C-S-…>`. One memo shared by
 * every modifier key (there are 8 on the board), created on first use.
 */
export function useModCounts() {
  shared ??= createRoot(() => {
    const { state } = app;
    return createMemo(() => {
      const counts: Record<keyof Mods, number> = { ctrl: 0, alt: 0, shift: 0, meta: 0 };
      const held = { ...state.mods }; // read the store once, not per key
      for (const e of state.layer().values())
        for (const mod of MODS)
          if (MODS.every((m) => e.token[m] === (m === mod || held[m]))) counts[mod]++;
      return counts;
    });
  });
  return shared;
}
