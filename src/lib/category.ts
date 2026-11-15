import type { Keymap } from "./types";

/** Where a keymap comes from. */
export type Category = "vim" | "distro" | "plugin" | "lsp";

export const CATEGORIES: { id: Category; label: string; hint: string }[] = [
  { id: "vim", label: "Vim default", hint: "Built into Vim/Neovim" },
  {
    id: "distro",
    label: "AstroNvim",
    hint: "Defaults from AstroNvim (astrocore, astrolsp, astroui…)",
  },
  { id: "plugin", label: "Plugin", hint: "Defaults set by a plugin" },
  { id: "lsp", label: "LSP", hint: "Language server actions (rename, references, code actions…)" },
];

const LSP_RE = /\blsp\b|vim\.lsp|lspconfig|astrolsp|language server|code ?action|diagnostic/i;

export function categorize(m: Keymap): Category {
  const text = `${m.desc ?? ""} ${m.rhs ?? ""} ${m.plugin ?? ""}`;
  if (LSP_RE.test(text)) return "lsp";
  if (m.source === "builtin" || m.plugin === "neovim") return "vim";
  if (!m.plugin || /^astro/i.test(m.plugin)) return "distro";
  return "plugin";
}

/** CSS custom properties defined in index.css. */
export const catFill = (c: Category) => `var(--cat-${c}-bg)`;
export const catColor = (c: Category) => `var(--cat-${c})`;
