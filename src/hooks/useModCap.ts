import { createMemo } from "solid-js";
import type { Mods } from "~/store";
import { app } from "~/store";

const MODS: (keyof Mods)[] = ["ctrl", "alt", "shift", "meta"];

/**
 * How many mappings in the current layer need a modifier key held, on top of the ones already
 * active: Ctrl shows the `<C-…>` keys, Ctrl with Shift held shows `<C-S-…>`.
 */
export function useModCounts() {
  const { state } = app;
  return createMemo(() => {
    const counts: Record<keyof Mods, number> = { ctrl: 0, alt: 0, shift: 0, meta: 0 };
    for (const e of state.layer().values())
      for (const mod of MODS) {
        const want = { ...state.mods, [mod]: true };
        if (MODS.every((m) => e.token[m] === want[m])) counts[mod]++;
      }
    return counts;
  });
}
