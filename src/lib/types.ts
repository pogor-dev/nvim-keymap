/** Neovim map modes we track. `v` covers visual + select, `x` visual only, `s` select only. */
export type Mode = "n" | "i" | "v" | "x" | "s" | "o" | "t" | "c";

export const ALL_MODES: Mode[] = ["n", "i", "v", "x", "s", "o", "t", "c"];

/** `preset`: bundled Neovim/AstroNvim defaults; `builtin`: stock Vim. */
export type Source = "preset" | "builtin";

/** One physical key press, with modifiers. `key` is the unshifted physical key id. */
export interface KeyToken {
  key: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
}

export interface Keymap {
  id: string;
  mode: Mode;
  /** The left-hand side as written (e.g. `<Leader>bd`). */
  lhs: string;
  keys: KeyToken[];
  desc?: string;
  rhs?: string;
  source: Source;
  plugin?: string;
  /** A which-key style group label, not an actual mapping. */
  group?: boolean;
  /** Synthesized operator + motion pair (`yw`, `di(`), shown on the keyboard but not counted. */
  derived?: boolean;
  /** For a derived pair, the operator part of `lhs` (`y` in `yw`, `gU` in `gUiw`). */
  operator?: string;
}
