// The shape of an example spec, shared by specs.ts, more-specs.ts, generate.ts and record.ts.

export interface Example {
  /** Buffer lines, with one `|` marking the cursor (it sits on the char after the bar). */
  text?: string[];
  /** Keys to press (Vim notation). Default: the lhs. */
  keys?: string;
  /** Keys pressed before the "before" snapshot (enter Insert/Visual, prime a search…). */
  setup?: string;
  /** Initial unnamed register (for p/P). */
  reg?: string;
  /** Keys to display when they differ from the ones recorded (AstroNvim maps). */
  shown?: string;
  /** The distro/plugin whose map this is. Default: stock Vim/Neovim. */
  plugin?: string;
  /** Buffer 'filetype' (e.g. "lua" so a Treesitter parser is attached). */
  ft?: string;
}

export interface Spec extends Example {
  mode: string;
  lhs: string;
  explain: string;
  /** Motion or text object to record the operated range for (set by generate.ts). */
  range?: string;
  /** An operator + motion pair synthesized by generate.ts. */
  derived?: boolean;
}

export const e = (mode: string, lhs: string, explain: string, example?: Example): Spec => ({
  mode,
  lhs,
  explain,
  ...example,
});
