// Visual mode: Block-mode variants of keys that already have an example (Vim's take on editing
// several lines at once, like multiple cursors) and the remaining Visual keys that edit text.

import { e, type Spec } from "./spec.ts";

const COLS = ["|foo = 1", "bar = 2", "baz = 3"];

/** Extra examples shown under a key's main one ("In Block mode…"). */
export const VARIANTS: Spec[] = [
  e("x", "c", "In Block mode (`<C-v>`), change the same columns on every line at once.", {
    text: COLS,
    setup: "<C-v>jjll",
    keys: "cqux<Esc>",
  }),
  e("x", "d", "In Block mode, delete a column from every line.", {
    text: ["|- a", "- b", "- c"],
    setup: "<C-v>jjl",
  }),
  e("x", "r", "In Block mode, overwrite a rectangle of text.", {
    text: COLS,
    setup: "<C-v>jjll",
    keys: "rx",
  }),
  e("x", "A", "After `$` in Block mode, `A` appends at the end of every line, even uneven ones.", {
    text: ["|a = 1", "bb = 22", "c = 3"],
    setup: "<C-v>jj$",
    keys: "A;<Esc>",
  }),
  e("x", "y", "In Block mode, yank a rectangle; `p` later pastes it as a block.", {
    text: COLS,
    setup: "<C-v>jjll",
  }),
  e("x", "p", "Put a yanked block over a Block selection, column by column.", {
    text: ["|a 1", "b 2"],
    setup: "<C-v>jy2l<C-v>j",
    keys: "p",
  }),
];

export const VISUAL: Spec[] = [
  e(
    "x",
    "O",
    "In Block mode, jump to the other corner on the same line (in other modes like `o`).",
    {
      text: COLS,
      setup: "<C-v>jjll",
    },
  ),
  e("x", "<C-v>", "Switch the selection to Block mode (columns).", {
    text: COLS,
    setup: "vjjll",
  }),
  e("x", "v", "Switch the selection to characterwise (or leave Visual mode if already in it).", {
    text: COLS,
    setup: "Vj",
  }),
  e("x", "V", "Switch the selection to linewise.", { text: COLS, setup: "vjl" }),
  e("x", "gv", "Swap the current selection with the previous one.", {
    text: ["foo bar baz"],
    setup: "0viw<Esc>wviw",
  }),
  e("x", "<C-G>", "Toggle between Visual mode and Select mode (typing replaces the selection).", {
    text: ["foo |bar"],
    setup: "viw",
  }),
  e("x", "<C-H>", "Move left (like `<BS>`), shrinking or growing the selection.", {
    text: ["foo |bar"],
    setup: "vll",
  }),
  e("x", "<C-\\><C-N>", "Leave Visual mode (like `<Esc>`).", { text: ["foo |bar"], setup: "viw" }),
  ...(
    [
      ["i)", "Select inside parentheses (same as `ib`).", ["f(a, |b)"]],
      ["a)", "Select the parentheses and what's inside (same as `ab`).", ["f(a, |b)"]],
      ["i}", "Select inside braces (same as `iB`).", ["x = { a, |b }"]],
      ["a}", "Select the braces and what's inside (same as `aB`).", ["x = { a, |b }"]],
      ["i]", "Select inside square brackets (same as `i[`).", ["t[1, |2]"]],
      ["a]", "Select the brackets and what's inside (same as `a[`).", ["t[1, |2]"]],
      ["i>", "Select inside angle brackets (same as `i<`).", ["Vec<i|nt>"]],
      ["a>", "Select the angle brackets and what's inside (same as `a<`).", ["Vec<i|nt>"]],
    ] satisfies [string, string, string[]][]
  ).map(([lhs, explain, text]) => e("x", lhs, explain, { text, setup: "v" })),
  // Treesitter incremental selection (new in Neovim 0.12): needs a parser, so the buffer is Lua.
  e("x", "an", "Grow the selection to the parent syntax node (Treesitter).", {
    text: ["local x = f(a, |b)"],
    setup: "v",
    ft: "lua",
  }),
  e("x", "in", "Shrink the selection to a child syntax node (Treesitter).", {
    text: ["local x = f(a, |b)"],
    setup: "vanan",
    ft: "lua",
  }),
  e("x", "]n", "Select the next syntax node (Treesitter).", {
    text: ["local x = f(|a, b)"],
    setup: "v",
    ft: "lua",
  }),
  e("x", "[n", "Select the previous syntax node (Treesitter).", {
    text: ["local x = f(a, |b)"],
    setup: "v",
    ft: "lua",
  }),
  e("x", "]N", "Select the next sibling node (Treesitter).", {
    text: ["local x = f(|a, b)"],
    setup: "v",
    ft: "lua",
  }),
  e("x", "[N", "Select the previous sibling node (Treesitter).", {
    text: ["local x = f(a, |b)"],
    setup: "v",
    ft: "lua",
  }),
];
