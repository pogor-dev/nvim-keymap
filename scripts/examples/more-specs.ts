// More recorded examples: the remaining stock keys that change text, the cursor or the selection,
// plus AstroNvim keys that are plain text edits. Same format as specs.ts.

import { e, type Example, type Spec } from "./spec.ts";

const LONG =
  "Neovim records every example in this app by typing the keys into a real editor and reading the result back.";

/** Examples for keys that specs.ts explains but doesn't show yet ("mode lhs" -> example). */
export const FILL: Record<string, Example> = {
  "n H": { text: ["one", "two", "three", "fo|ur"] },
  "n M": { text: ["|one", "two", "three", "four", "five"] },
  "n L": { text: ["o|ne", "two", "three"] },
  "n `": { text: ["foo b|ar", "baz", "qux"], setup: "majj0", keys: "`a" },
  "n '": { text: ["  foo b|ar", "baz", "qux"], setup: "majj0", keys: "'a" },
  "n q": { text: ["|one", "two"], keys: "qaA;<Esc>q" },
  "n @": { text: ["|one", "two"], setup: "qaA;<Esc>qj", keys: "@a" },
  "n Q": { text: ["|one", "two"], setup: "qaA;<Esc>qj", keys: "Q" },
  "n <C-o>": { text: ["|one", "two", "three"], setup: "G", keys: "<C-o>" },
  "n <Tab>": { text: ["|one", "two", "three"], setup: "G<C-o>", keys: "<Tab>" },
  "n gv": { text: ["foo |bar baz"], setup: "viw<Esc>w" },
  "n gi": { text: ["|foo", "bar"], setup: "A!<Esc>j0" },
  "n gd": { text: ["local x = 1", "print(|x)"] },
  "x <Esc>": { text: ["foo |bar"], setup: "viw" },
  "i <C-o>": { text: ["foo |bar baz"], setup: "i", keys: "<C-o>dw" },
  "i <C-a>": { text: ["|"], setup: "ihello<Esc>o", keys: "<C-a>" },
  "i <C-n>": { text: ["foobar fooqux", "|"], setup: "ifo" },
  "i <C-p>": { text: ["foobar fooqux", "|"], setup: "ifo" },
  "i <C-v>": { text: ["caf|"], setup: "a", keys: "<C-v>u00e9" },
  "i <C-k>": { text: ["no|l"], setup: "a", keys: "<C-k>e:" },
};

export const MORE: Spec[] = [
  // ── motions ────────────────────────────────────────────────────────────────────────────────
  e("n", "_", "Go to the first non-blank of the line; with a count, `N-1` lines down.", {
    text: ["    return |x"],
  }),
  e("n", "<CR>", "Go to the first non-blank character of the next line (like `+`).", {
    text: ["fo|o", "  bar"],
  }),
  e("n", "<BS>", "Move one character left, wrapping to the previous line at the start.", {
    text: ["foo", "|bar"],
  }),
  e("n", "<Space>", "Move one character right, wrapping to the next line at the end.", {
    text: ["fo|o", "bar"],
  }),
  e("n", "<Left>", "Move one character left (like `h`).", { text: ["hel|lo"] }),
  e("n", "<Right>", "Move one character right (like `l`).", { text: ["hel|lo"] }),
  e("n", "<Up>", "Move up one line (like `k`).", { text: ["first", "sec|ond"] }),
  e("n", "<Down>", "Move down one line (like `j`).", { text: ["fir|st", "second"] }),
  e("n", "<Home>", "Go to the first column of the line (like `0`).", { text: ["  foo |bar"] }),
  e("n", "<End>", "Go to the last character of the line (like `$`).", { text: ["fo|o bar"] }),
  e("n", "<S-Left>", "Move back one word (like `b`).", { text: ["foo bar |baz"] }),
  e("n", "<S-Right>", "Move forward one word (like `w`).", { text: ["|foo bar baz"] }),
  e("n", "<C-Left>", "Move back one WORD (like `B`).", { text: ["foo.bar |baz"] }),
  e("n", "<C-Right>", "Move forward one WORD (like `W`).", { text: ["|foo.bar baz"] }),
  e("n", "<C-Home>", "Go to the first character of the first line.", {
    text: ["one", "two", "th|ree"],
  }),
  e("n", "<C-End>", "Go to the last character of the last line.", {
    text: ["o|ne", "two", "three"],
  }),
  e("n", "gE", "Jump back to the end of the previous WORD.", { text: ["foo.bar |baz"] }),
  e("n", "g0", "Go to the first character of the screen line (differs from `0` with wrap).", {
    text: ["  foo |bar"],
  }),
  e("n", "g$", "Go to the last character of the screen line (differs from `$` with wrap).", {
    text: ["fo|o bar"],
  }),
  e("n", "gm", "Go to the middle of the screen width, or the line end if the line is shorter.", {
    text: [`|${LONG}`],
  }),
  e("n", "gj", "Move down one screen line, so wrapped lines count as several.", {
    text: ["fir|st", "second"],
  }),
  e("n", "gk", "Move up one screen line.", { text: ["first", "sec|ond"] }),
  e("n", "[[", "Go back to the previous section: a `{` in the first column.", {
    text: ["{", "  a", "}", "{", "  |b", "}"],
  }),
  e("n", "]]", "Go to the next section: a `{` in the first column.", {
    text: ["{", "  |a", "}", "{", "  b", "}"],
  }),
  e("n", "[(", "Go back to the `(` that encloses the cursor.", { text: ["f(a, g(b), |c)"] }),
  e("n", "])", "Go to the `)` that closes the enclosing parentheses.", {
    text: ["f(|a, g(b), c)"],
  }),
  e("n", "[{", "Go back to the `{` that encloses the cursor.", {
    text: ["if x {", "  y = 1", "  |z = 2", "}"],
  }),
  e("n", "]}", "Go to the `}` that closes the enclosing block.", {
    text: ["if x {", "  |y = 1", "  z = 2", "}"],
  }),
  e(
    "n",
    "gD",
    "Go to the first use of the word under the cursor in the file (global definition).",
    {
      text: ["x = 1", "local x = 2", "print(|x)"],
    },
  ),
  e("n", "g#", "Like `#` (search backward for the word) but also matches inside longer words.", {
    text: ["other_name = |name"],
  }),
  e("n", "gn", "Select the next match of the last search. `cgn` changes it and `.` repeats.", {
    text: ["|a foo b foo"],
    setup: "/foo<CR>0",
  }),
  e("n", "gN", "Select the previous match of the last search.", {
    text: ["a foo b foo |c"],
    setup: "/foo<CR>$",
  }),

  // ── editing ────────────────────────────────────────────────────────────────────────────────
  e("n", "<Del>", "Delete the character under the cursor (like `x`).", { text: ["hel|lo"] }),
  e("n", "<Insert>", "Enter Insert mode before the cursor (like `i`).", { text: ["foo |bar"] }),
  e("n", '"', 'Pick the register for the next delete, yank or put: `"ayiw` yanks into `a`.', {
    text: ["foo |bar"],
    keys: '"ayiw',
  }),
  e("n", "gP", "Put before the cursor and leave the cursor just after the new text.", {
    text: ["|world"],
    reg: "hello ",
  }),
  e("n", "gq", "Format lines to 'textwidth' (79 if unset): `gqq` the line, `gqip` the paragraph.", {
    text: [`|${LONG}`],
    keys: "gqq",
  }),
  e("n", "gw", "Format lines like `gq` but keep the cursor where it was: `gww`, `gwip`.", {
    text: [`Neovim |${LONG.slice(7)}`],
    keys: "gww",
  }),
  e("n", "&", "Repeat the last `:s` substitution on the current line.", {
    text: ["|a a", "a a"],
    setup: ":s/a/b/<CR>j",
  }),
  e("n", "g&", "Repeat the last `:s` substitution on every line, with the same flags.", {
    text: ["|a a", "a a", "a a"],
    setup: ":s/a/b/g<CR>",
  }),
  e("n", "@:", "Repeat the last command-line command.", {
    text: ["|a a", "a a"],
    setup: ":s/a/b/<CR>j",
  }),
  e("n", "g;", "Go to the previous position in the change list (where you last edited).", {
    text: ["|one", "two", "three"],
    setup: "xG",
  }),
  e("n", "g,", "Go to the next position in the change list.", {
    text: ["|one", "two", "three"],
    setup: "xjjxg;g;",
  }),

  // ── visual ─────────────────────────────────────────────────────────────────────────────────
  e("x", "<C-c>", "Leave Visual mode (like `<Esc>`).", { text: ["foo |bar"], setup: "viw" }),
  e("x", "g<C-x>", "Decrement numbers as a sequence: the first by 1, the next by 2…", {
    text: ["|5", "5", "5"],
    setup: "VG",
  }),
  e("x", "gq", "Format the selected lines to 'textwidth'.", { text: [`|${LONG}`], setup: "V" }),
  ...(
    [
      ["iW", "Select the inner WORD.", ["foo.b|ar baz"]],
      ["aW", "Select a WORD plus its trailing space.", ["foo.b|ar baz"]],
      ["is", "Select the inner sentence.", ["One. Tw|o three. Four."]],
      ["as", "Select a sentence plus its trailing space.", ["One. Tw|o three. Four."]],
      ["ap", "Select a paragraph plus the blank line after it.", ["a|1", "a2", "", "b"]],
      ["a(", "Select the parentheses and what's inside.", ["f(a, |b)"]],
      ["ib", "Select inside parentheses (same as `i(`).", ["f(a, |b)"]],
      ["ab", "Select the parentheses and what's inside (same as `a(`).", ["f(a, |b)"]],
      ["a{", "Select the braces and what's inside.", ["x = { a, |b }"]],
      ["iB", "Select inside braces (same as `i{`).", ["x = { a, |b }"]],
      ["aB", "Select the braces and what's inside (same as `a{`).", ["x = { a, |b }"]],
      ["i[", "Select inside square brackets.", ["t[1, |2]"]],
      ["a[", "Select the square brackets and what's inside.", ["t[1, |2]"]],
      ["i<", "Select inside angle brackets.", ["Vec<i|nt>"]],
      ["a<", "Select the angle brackets and what's inside.", ["Vec<i|nt>"]],
      ['a"', "Select a double-quoted string, quotes included.", ['s = "hel|lo"']],
      ["i'", "Select inside single quotes.", ["s = 'hel|lo'"]],
      ["a'", "Select a single-quoted string, quotes included.", ["s = 'hel|lo'"]],
      ["i`", "Select inside backticks.", ["s = `hel|lo`"]],
      ["a`", "Select a backtick string, backticks included.", ["s = `hel|lo`"]],
      ["it", "Select inside an XML/HTML tag.", ["<b>he|llo</b>"]],
      ["at", "Select a whole tag, tags included.", ["<b>he|llo</b>"]],
    ] satisfies [string, string, string[]][]
  ).map(([lhs, explain, text]) => e("x", lhs, explain, { text, setup: "v" })),

  // ── operator-pending text objects ──────────────────────────────────────────────────────────
  e("o", "aW", "A WORD: the WORD plus surrounding space. `daW` removes it cleanly.", {
    text: ["foo.b|ar baz"],
    keys: "daW",
  }),
  e("o", "as", "A sentence, plus the space after it.", {
    text: ["One. Tw|o three. Four."],
    keys: "das",
  }),
  e("o", 'i"', "Inside double quotes. `ci\"` changes a string's contents.", {
    text: ['s = "hel|lo"'],
    keys: 'di"',
  }),
  e("o", 'a"', "A double-quoted string, quotes included.", {
    text: ['s = "hel|lo"'],
    keys: 'da"',
  }),

  // ── insert ─────────────────────────────────────────────────────────────────────────────────
  e("i", "<C-c>", "Leave Insert mode quickly (skips abbreviations and InsertLeave autocommands).", {
    text: ["foo|"],
    setup: "a",
  }),
  e("i", "<C-[>", "Leave Insert mode (the same key as `<Esc>`).", { text: ["foo|"], setup: "a" }),
  e("i", "<C-@>", "Insert the text from the last Insert session again, then leave Insert mode.", {
    text: ["|"],
    setup: "ihello<Esc>o",
    keys: "<Nul>",
  }),
  e("i", "<C-m>", "Start a new line (the same key as Enter).", {
    text: ["foo |bar"],
    setup: "i",
  }),
  e("i", "<C-q>", "Insert the next key literally (like `<C-v>`): `<C-q>u00e9` gives é.", {
    text: ["caf|"],
    setup: "a",
    keys: "<C-q>u00e9",
  }),
  e("i", "<C-g>j", "Move down a line, to the column where you started inserting.", {
    text: ["ab|cdef", "abcdef"],
    setup: "iXY",
  }),
  e("i", "<C-g>k", "Move up a line, to the column where you started inserting.", {
    text: ["abcdef", "ab|cdef"],
    setup: "iXY",
  }),
  e("i", "<C-x><C-l>", "Complete a whole line from lines in the buffer.", {
    text: ["hello world", "|"],
    setup: "ihe",
  }),
  e("i", "<C-x><C-n>", "Complete a keyword from the current file only.", {
    text: ["foobar", "|"],
    setup: "ifo",
  }),
  e("i", "<C-r><C-r>", "Insert a register literally, without treating its text as typed keys.", {
    text: ["x = |"],
    setup: "A",
    reg: "42",
    keys: '<C-r><C-r>"',
  }),
  e("i", "<C-r>=", "Insert the result of an expression: `<C-r>=2*21<CR>` inserts 42.", {
    text: ["x = |"],
    setup: "A",
    keys: "<C-r>=2*21<CR>",
  }),
  e("i", "<Tab>", "Insert a tab, or spaces with 'expandtab' (and jump in an active snippet).", {
    text: ["|foo"],
    setup: "i",
  }),
  e("i", "<Del>", "Delete the character under the cursor.", { text: ["ab|c"], setup: "i" }),
  e("i", "<Insert>", "Toggle between Insert and Replace mode.", {
    text: ["|abc"],
    setup: "i",
    keys: "<Insert>XY",
  }),
  ...(
    [
      ["<Left>", "Move one character left.", ["hel|lo"], "i"],
      ["<Right>", "Move one character right.", ["hel|lo"], "i"],
      ["<Up>", "Move up one line.", ["first", "sec|ond"], "i"],
      ["<Down>", "Move down one line.", ["fir|st", "second"], "i"],
      ["<Home>", "Go to the start of the line.", ["foo |bar"], "i"],
      ["<End>", "Go past the end of the line.", ["fo|o bar"], "i"],
      ["<S-Left>", "Move back one word.", ["foo bar |baz"], "i"],
      ["<S-Right>", "Move forward one word.", ["|foo bar baz"], "i"],
      ["<C-Left>", "Move back one WORD.", ["foo.bar |baz"], "i"],
      ["<C-Right>", "Move forward one WORD.", ["|foo.bar baz"], "i"],
      ["<C-Home>", "Go to the start of the first line.", ["one", "tw|o"], "i"],
      ["<C-End>", "Go past the end of the last line.", ["o|ne", "two"], "i"],
    ] satisfies [string, string, string[], string][]
  ).map(([lhs, explain, text, setup]) => e("i", lhs, explain, { text, setup })),
];

/** AstroNvim keys that are text edits: recorded by pressing the stock keys they run. */
export const ASTRO = [
  e("n", "<Leader>/", "Toggle a comment on the current line (AstroNvim maps this to `gcc`).", {
    text: ["|local x = 1"],
    keys: "gcc",
    shown: "<Space>/",
  }),
  e("x", "<Leader>/", "Toggle comments on the selected lines (runs `gc`).", {
    text: ["|a = 1", "b = 2"],
    setup: "Vj",
    keys: "gc",
    shown: "<Space>/",
  }),
  e("n", "gco", "Add a comment on a new line below and start typing it.", {
    text: ["  |local x = 1"],
    keys: ':t.<CR>^"_C.<Esc>gcc$"_s',
    shown: "gco",
  }),
  e("n", "gcO", "Add a comment on a new line above and start typing it.", {
    text: ["  |local x = 1"],
    keys: ':t-<CR>^"_C.<Esc>gcc$"_s',
    shown: "gcO",
  }),
  e("x", "<Tab>", "Indent the selected lines and keep them selected (runs `>gv`).", {
    text: ["|a", "b"],
    setup: "Vj",
    keys: ">gv",
    shown: "<Tab>",
  }),
  e("x", "<S-Tab>", "Dedent the selected lines and keep them selected (runs `<gv`).", {
    text: ["  |a", "  b"],
    setup: "Vj",
    keys: "<gv",
    shown: "<S-Tab>",
  }),
  e("n", "j", "Move down a line. Without a count AstroNvim moves by screen line (`gj`).", {
    text: ["fir|st", "second"],
    keys: "gj",
    shown: "j",
  }),
  e("n", "k", "Move up a line. Without a count AstroNvim moves by screen line (`gk`).", {
    text: ["first", "sec|ond"],
    keys: "gk",
    shown: "k",
  }),
  e("x", "j", "Extend the selection down a screen line (`gj` without a count).", {
    text: ["fir|st", "second"],
    setup: "v",
    keys: "gj",
    shown: "j",
  }),
  e("x", "k", "Extend the selection up a screen line (`gk` without a count).", {
    text: ["first", "sec|ond"],
    setup: "v",
    keys: "gk",
    shown: "k",
  }),
  e("o", "ig", "Text object for the Git hunk under the cursor: `dig` deletes it, `yig` yanks it."),
  e("x", "ig", "Select the Git hunk under the cursor (gitsigns)."),
].map((s) => ({ ...s, plugin: "AstroNvim" }));

export const BETTER_ESCAPE = ["jj", "jk"].map((lhs) =>
  e("i", lhs, `Leave Insert mode by typing \`${lhs}\` quickly (better-escape.nvim).`, {
    text: ["foo|"],
    setup: "a",
    keys: "<Esc>",
    shown: lhs,
    plugin: "better-escape.nvim",
  }),
);
