import { UNSHIFTED_TO_SHIFTED } from "~/lib/keys";
import type { Mods } from "~/store";

/** One cap (or gap) on the on-screen keyboard. Widths are in key units. */
export interface KeyDef {
  id: string;
  label?: string;
  w?: number;
  mod?: keyof Mods;
  inert?: boolean;
  spacer?: boolean;
}

const k = (id: string, w = 1, label?: string): KeyDef => ({ id, w, label });
let spacers = 0;
const sp = (w: number): KeyDef => ({ id: `spacer-${spacers++}`, w, spacer: true });
const mod = (m: keyof Mods, label: string, w: number): KeyDef => ({
  id: `mod-${m}-${label}-${w}`,
  w,
  label,
  mod: m,
});
const inert = (label: string, w: number): KeyDef => ({
  id: `inert-${label}`,
  w,
  label,
  inert: true,
});
const chars = (s: string) => s.split("").map((c) => k(c));

/** ANSI main block. */
export const MAIN: KeyDef[][] = [
  [
    k("Esc", 1, "Esc"),
    sp(1),
    ...[1, 2, 3, 4].map((n) => k(`F${n}`)),
    sp(0.5),
    ...[5, 6, 7, 8].map((n) => k(`F${n}`)),
    sp(0.5),
    ...[9, 10, 11, 12].map((n) => k(`F${n}`)),
  ],
  [...chars("`1234567890-="), k("BS", 2, "⌫ Bksp")],
  [k("Tab", 1.5, "⇥ Tab"), ...chars("qwertyuiop[]"), k("\\", 1.5)],
  [inert("Caps", 1.75), ...chars("asdfghjkl;'"), k("CR", 2.25, "⏎ Enter")],
  [mod("shift", "⇧ Shift", 2.25), ...chars("zxcvbnm,./"), mod("shift", "⇧ Shift", 2.75)],
  [
    mod("ctrl", "Ctrl", 1.25),
    mod("meta", "Super", 1.25),
    mod("alt", "Alt", 1.25),
    k("Space", 6.25, "Space"),
    mod("alt", "Alt", 1.25),
    mod("meta", "Super", 1.25),
    inert("Menu", 1.25),
    mod("ctrl", "Ctrl", 1.25),
  ],
];

/** Ins/Home/PgUp cluster and arrows. */
export const NAV: KeyDef[][] = [
  [sp(3)],
  [k("Insert", 1, "Ins"), k("Home"), k("PageUp", 1, "PgUp")],
  [k("Del", 1, "Del"), k("End"), k("PageDown", 1, "PgDn")],
  [sp(3)],
  [sp(1), k("Up", 1, "↑"), sp(1)],
  [k("Left", 1, "←"), k("Down", 1, "↓"), k("Right", 1, "→")],
];

/** Printed label, following Shift for letters and symbols. */
export function capLabel(def: KeyDef, shift: boolean) {
  if (def.label) return def.label;
  if (shift && def.id.length === 1) {
    if (/[a-z]/.test(def.id)) return def.id.toUpperCase();
    return UNSHIFTED_TO_SHIFTED[def.id] ?? def.id;
  }
  return def.id;
}
