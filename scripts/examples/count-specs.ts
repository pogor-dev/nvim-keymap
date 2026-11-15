// What a count does to a key (`10k`, `3dd`, `5<C-a>`), each with an example recorded with a small
// count. `{N}` in the explanation is replaced by the count the user typed.
//
// c(mode, lhs, explain, example) where example.keys includes the count.

import { e, type Example, type Spec } from "./spec.ts";

const c = (mode: string, lhs: string, explain: string, example: Example): Spec =>
  e(mode, lhs, explain, example);

const LINES = ["line 1", "line 2", "line 3", "line 4", "line 5", "line 6"];
const at = (row: number, col = 0) =>
  LINES.map((l, i) => (i === row ? l.slice(0, col) + "|" + l.slice(col) : l));
const WORDS = "one two three four five six";
const WORDS_P = "one.two three.four five six";

export const COUNTS: Spec[] = [
  // ── motions ────────────────────────────────────────────────────────────────────────────────
  c("n", "j", "Move down {N} lines.", { text: at(0), keys: "3j" }),
  c("n", "k", "Move up {N} lines.", { text: at(5), keys: "3k" }),
  c("n", "h", "Move {N} characters left.", { text: [`one two th|ree`], keys: "3h" }),
  c("n", "l", "Move {N} characters right.", { text: [`|one two three`], keys: "3l" }),
  c("n", "w", "Move forward {N} words.", { text: [`|${WORDS}`], keys: "3w" }),
  c("n", "b", "Move back {N} words.", { text: [`one two three four |five six`], keys: "3b" }),
  c("n", "e", "Move to the end of the {N}th word ahead.", { text: [`|${WORDS}`], keys: "3e" }),
  c("n", "W", "Move forward {N} WORDs.", { text: [`|${WORDS_P}`], keys: "2W" }),
  c("n", "B", "Move back {N} WORDs.", { text: ["one.two three.four |five six"], keys: "2B" }),
  c("n", "E", "Move to the end of the {N}th WORD ahead.", { text: [`|${WORDS_P}`], keys: "2E" }),
  c("n", "$", "Move to the end of the line {N}-1 lines down.", { text: at(0, 2), keys: "3$" }),
  c("n", "_", "Move to the first non-blank {N}-1 lines down.", {
    text: ["  |a", "  b", "  c"],
    keys: "3_",
  }),
  c("n", "+", "Move to the first non-blank {N} lines down.", { text: at(0), keys: "3+" }),
  c("n", "-", "Move to the first non-blank {N} lines up.", { text: at(5), keys: "3-" }),
  c("n", "G", "Go to line {N}.", { text: at(0), keys: "4G" }),
  c("n", "gg", "Go to line {N}.", { text: at(5), keys: "2gg" }),
  c("n", "|", "Go to column {N}.", { text: [`|${WORDS}`], keys: "9|" }),
  c("n", "%", "Go to the line {N}% of the way through the file.", { text: at(0), keys: "50%" }),
  c("n", "f", "Jump onto the {N}th occurrence of the character to the right.", {
    text: ["|a, b, c, d"],
    keys: "3f,",
  }),
  c("n", "t", "Jump till (just before) the {N}th occurrence of the character.", {
    text: ["|a, b, c, d"],
    keys: "2t,",
  }),
  c("n", ";", "Repeat the last `f`/`t` {N} times.", {
    text: ["|a, b, c, d"],
    setup: "f,",
    keys: "2;",
  }),
  c("n", "}", "Move forward {N} paragraphs.", {
    text: ["|a", "", "b", "", "c", "", "d"],
    keys: "2}",
  }),
  c("n", "{", "Move back {N} paragraphs.", {
    text: ["a", "", "b", "", "c", "", "|d"],
    keys: "2{",
  }),
  c("n", "n", "Jump to the {N}th next match of the last search.", {
    text: ["|x a a a a"],
    setup: "/a<CR>0",
    keys: "3n",
  }),
  c("n", "*", "Jump to the {N}th next occurrence of the word under the cursor.", {
    text: ["|foo bar foo bar foo foo"],
    keys: "2*",
  }),
  c("n", "H", "Move to line {N} from the top of the window.", { text: at(5), keys: "3H" }),
  c("n", "L", "Move to line {N} from the bottom of the window.", { text: at(0), keys: "3L" }),

  // ── edits ──────────────────────────────────────────────────────────────────────────────────
  c("n", "x", "Delete {N} characters under and after the cursor.", {
    text: ["|hello world"],
    keys: "3x",
  }),
  c("n", "X", "Delete {N} characters before the cursor.", { text: ["hello| world"], keys: "3X" }),
  c("n", "dd", "Delete {N} lines.", { text: at(1), keys: "3dd" }),
  c("n", "yy", "Yank {N} lines.", { text: at(1), keys: "2yy" }),
  c("n", "cc", "Change {N} lines (replace them with one line you type).", {
    text: at(1),
    keys: "3ccnew<Esc>",
  }),
  c("n", "D", "Delete to the end of the line and the next {N}-1 lines.", {
    text: at(1, 2),
    keys: "2D",
  }),
  c("n", "C", "Change to the end of the line and the next {N}-1 lines.", {
    text: at(1, 2),
    keys: "2C",
  }),
  c("n", "s", "Delete {N} characters and enter Insert mode.", {
    text: ["|hello world"],
    keys: "5s",
  }),
  c("n", "S", "Change {N} whole lines.", { text: at(1), keys: "2S" }),
  c("n", "r", "Replace {N} characters with the one you type.", {
    text: ["|hello"],
    keys: "3rx",
  }),
  c("n", "~", "Toggle the case of {N} characters.", { text: ["|hello world"], keys: "5~" }),
  c("n", "J", "Join {N} lines (at least two).", { text: at(0), keys: "3J" }),
  c("n", ">", "`{N}>>` indents {N} lines.", { text: at(0), keys: "3>>" }),
  c("n", "<", "`{N}<<` dedents {N} lines.", { text: ["  |a", "  b", "  c"], keys: "2<<" }),
  c("n", "p", "Put the register {N} times.", { text: ["|x"], reg: "ab", keys: "3p" }),
  c("n", "P", "Put the register {N} times before the cursor.", {
    text: ["|x"],
    reg: "ab",
    keys: "3P",
  }),
  c("n", "<C-a>", "Add {N} to the number under or after the cursor.", {
    text: ["|x = 10"],
    keys: "5<C-a>",
  }),
  c("n", "<C-x>", "Subtract {N} from the number under or after the cursor.", {
    text: ["|x = 10"],
    keys: "5<C-x>",
  }),
  c("n", "u", "Undo {N} changes.", { text: ["|abc"], setup: "xxx", keys: "2u" }),
  c("n", ".", "Repeat the last change, with {N} as its new count.", {
    text: ["|abcdefgh"],
    setup: "x",
    keys: "3.",
  }),
  c("n", "i", "Insert the typed text {N} times.", { text: ["|x"], keys: "3iab<Esc>" }),
  c("n", "a", "Append the typed text {N} times.", { text: ["|x"], keys: "3aab<Esc>" }),
  c("n", "A", "Append the typed text at the end of the line {N} times.", {
    text: ["|x"],
    keys: "3A-<Esc>",
  }),
  c("n", "o", "Open a line below and type it {N} times.", { text: ["|x"], keys: "3oab<Esc>" }),
  c("n", "@", "Play the macro {N} times.", {
    text: ["|a", "b", "c", "d"],
    setup: "qaA;<Esc>jq",
    keys: "2@a",
  }),
  // AstroNvim's j/k move by screen line, but with a count they move real lines like stock j/k.
  ...(["n", "x"] as const).flatMap((mode) => [
    {
      ...c(mode, "j", "Move down {N} lines (with a count AstroNvim's `j` is the stock `j`).", {
        text: at(0),
        setup: mode === "x" ? "v" : undefined,
        keys: "3j",
      }),
      plugin: "AstroNvim",
    },
    {
      ...c(mode, "k", "Move up {N} lines (with a count AstroNvim's `k` is the stock `k`).", {
        text: at(5),
        setup: mode === "x" ? "v" : undefined,
        keys: "3k",
      }),
      plugin: "AstroNvim",
    },
  ]),
];
