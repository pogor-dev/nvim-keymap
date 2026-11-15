// Longer explanations and runnable examples for stock Vim keys.
// `generate.ts` runs every example in a clean Neovim and stores the real before/after state in
// src/lib/examples.json. Text uses `|` to mark the cursor (it sits on the char after the bar).
//
// e(mode, lhs, explain, example?): see spec.ts for the example fields.

import { ASTRO, BETTER_ESCAPE, FILL, MORE } from "./more-specs.ts";
import { e, type Spec } from "./spec.ts";
import { VISUAL } from "./visual-specs.ts";

const PARA = ["first paragraph line", "still the first one", "", "second paragraph", "", "third"];

const BASE: Spec[] = [
  // ── motions ────────────────────────────────────────────────────────────────────────────────
  e("n", "h", "Move one character left. Takes a count: `5h`.", { text: ["hel|lo world"] }),
  e("n", "l", "Move one character right. Takes a count: `5l`.", { text: ["hel|lo world"] }),
  e("n", "j", "Move down one line, keeping the column when it can. `5j` moves five lines.", {
    text: ["first l|ine", "second line"],
  }),
  e("n", "k", "Move up one line, keeping the column when it can.", {
    text: ["first line", "second l|ine"],
  }),
  e(
    "n",
    "w",
    "Jump to the start of the next word. A word is letters/digits/underscores, or a run of punctuation, so `.` stops it.",
    { text: ["|foo.bar baz"] },
  ),
  e("n", "W", "Jump to the start of the next WORD: anything separated by whitespace.", {
    text: ["|foo.bar baz"],
  }),
  e("n", "b", "Jump back to the start of the current or previous word.", {
    text: ["foo.bar |baz"],
  }),
  e("n", "B", "Jump back to the start of the previous WORD (whitespace-separated).", {
    text: ["foo.bar |baz"],
  }),
  e("n", "e", "Jump to the end of the current or next word.", { text: ["|foo.bar baz"] }),
  e("n", "E", "Jump to the end of the current or next WORD.", { text: ["|foo.bar baz"] }),
  e("n", "ge", "Jump back to the end of the previous word.", { text: ["foo bar |baz"] }),
  e("n", "0", "Go to the very first column of the line.", { text: ["    return |x"] }),
  e("n", "^", "Go to the first non-blank character of the line.", { text: ["    return |x"] }),
  e("n", "$", "Go to the last character of the line. `2$` goes to the end of the next line.", {
    text: ["    re|turn x"],
  }),
  e("n", "g_", "Go to the last non-blank character of the line.", { text: ["|return x   "] }),
  e("n", "gg", "Go to the first line (or line N with a count: `12gg`).", {
    text: ["one", "two", "thr|ee"],
  }),
  e("n", "G", "Go to the last line (or line N with a count: `12G`).", {
    text: ["o|ne", "two", "three"],
  }),
  e(
    "n",
    "f",
    "Find a character to the right on this line and jump onto it: `f{char}`. `;` and `,` repeat it.",
    { text: ["|print(name)"], keys: "f(" },
  ),
  e("n", "F", "Find a character to the left on this line and jump onto it: `F{char}`.", {
    text: ["print(name|)"],
    keys: "F(",
  }),
  e("n", "t", "Jump till (just before) a character to the right: `t{char}`. Great with `dt)`.", {
    text: ["|print(name)"],
    keys: "t(",
  }),
  e("n", "T", "Jump till (just after) a character to the left: `T{char}`.", {
    text: ["print(name|)"],
    keys: "T(",
  }),
  e("n", ";", "Repeat the last `f`, `F`, `t` or `T` in the same direction.", {
    text: ["|a, b, c"],
    setup: "f,",
  }),
  e("n", ",", "Repeat the last `f`, `F`, `t` or `T` in the opposite direction.", {
    text: ["|a, b, c"],
    setup: "f,;",
  }),
  e("n", "%", "Jump to the matching bracket: `(` `)`, `[` `]`, `{` `}`.", {
    text: ["if |(a and (b or c)) then"],
  }),
  e("n", "}", "Jump forward to the next blank line (end of paragraph).", {
    text: ["|first paragraph line", ...PARA.slice(1)],
  }),
  e("n", "{", "Jump back to the previous blank line (start of paragraph).", {
    text: [...PARA.slice(0, 3), "second |paragraph", ...PARA.slice(4)],
  }),
  e("n", ")", "Jump forward to the start of the next sentence.", {
    text: ["|One sentence. Another one."],
  }),
  e("n", "(", "Jump back to the start of the current or previous sentence.", {
    text: ["One sentence. Another |one."],
  }),
  e("n", "+", "Go to the first non-blank character of the next line.", {
    text: ["fun|ction()", "    body()"],
  }),
  e("n", "-", "Go to the first non-blank character of the previous line.", {
    text: ["    body()", "fun|ction()"],
  }),
  e("n", "|", "Go to a column: `20|` jumps to column 20 (column 1 without a count).", {
    text: ["abcdef|ghij"],
  }),
  e(
    "n",
    "/",
    "Search forward for a pattern: `/{pattern}<CR>`. `n` and `N` go to the next/previous match.",
    { text: ["|one two", "three two"], keys: "/two<CR>" },
  ),
  e("n", "?", "Search backward for a pattern: `?{pattern}<CR>`.", {
    text: ["one two", "three |two"],
    keys: "?one<CR>",
  }),
  e("n", "n", "Go to the next match of the last search, in the search's direction.", {
    text: ["|a foo b foo c foo"],
    setup: "/foo<CR>",
  }),
  e("n", "N", "Go to the previous match of the last search.", {
    text: ["|a foo b foo c foo"],
    setup: "/foo<CR>n",
  }),
  e("n", "*", "Search forward for the whole word under the cursor.", {
    text: ["|name = name .. other_name"],
  }),
  e("n", "#", "Search backward for the whole word under the cursor.", {
    text: ["name = other_name .. |name"],
  }),
  e("n", "g*", "Like `*` but also matches the word inside longer words.", {
    text: ["|name = other_name"],
  }),
  e(
    "n",
    "H",
    "Move the cursor to the top line of the window (`3H`: third line from the top). The view doesn't scroll.",
  ),
  e("n", "M", "Move the cursor to the middle line of the window.", undefined),
  e("n", "L", "Move the cursor to the bottom line of the window.", undefined),
  e(
    "n",
    "`",
    "Jump to the exact position of a mark: backtick then `a` goes to mark a. Two backticks jump back to where you were.",
  ),
  e(
    "n",
    "'",
    "Jump to the first non-blank of a mark's line: `'a`. `''` jumps back to the last line.",
  ),

  // ── insert / visual entry ──────────────────────────────────────────────────────────────────
  e("n", "i", "Enter Insert mode before the cursor.", { text: ["he|llo"] }),
  e("n", "a", "Enter Insert mode after the cursor (append).", { text: ["he|llo"] }),
  e("n", "I", "Enter Insert mode before the first non-blank character of the line.", {
    text: ["    ret|urn x"],
  }),
  e("n", "A", "Enter Insert mode at the end of the line.", { text: ["    ret|urn x"] }),
  e("n", "gI", "Enter Insert mode at column 1, before any indentation.", {
    text: ["    ret|urn x"],
  }),
  e("n", "o", "Open a new line below, indented, and enter Insert mode.", {
    text: ["if |ok then", "end"],
  }),
  e("n", "O", "Open a new line above and enter Insert mode.", { text: ["if ok then", "e|nd"] }),
  e("n", "v", "Start charwise Visual mode to select text; then use an operator like `d` or `y`.", {
    text: ["foo |bar baz"],
    keys: "ve",
  }),
  e("n", "V", "Start linewise Visual mode: whole lines are selected.", {
    text: ["o|ne", "two", "three"],
    keys: "Vj",
  }),
  e("n", "<C-v>", "Start blockwise Visual mode: select a rectangle (columns across lines).", {
    text: ["|abc", "def", "ghi"],
    keys: "<C-v>jl",
  }),

  // ── edits ──────────────────────────────────────────────────────────────────────────────────
  e(
    "n",
    "d",
    "Delete operator: `d{motion}` or `d{text object}`, e.g. `dw` (to next word), `diw` (inner word), `dap` (paragraph). Deleted text goes to the unnamed register.",
    { text: ["foo |bar baz"], keys: "dw" },
  ),
  e("n", "dd", "Delete the whole line (`3dd`: three lines). It's stored for `p`.", {
    text: ["one", "t|wo", "three"],
  }),
  e("n", "D", "Delete from the cursor to the end of the line (same as `d$`).", {
    text: ["foo |bar baz"],
  }),
  e(
    "n",
    "c",
    'Change operator: delete `c{motion}` and enter Insert mode, e.g. `cw`, `ciw`, `ci"`.',
    { text: ['print("|hello")'], keys: 'ci"' },
  ),
  e("n", "cc", "Change the whole line: clear it (keeping indent) and enter Insert mode.", {
    text: ["  old |line", "next"],
  }),
  e("n", "C", "Change from the cursor to the end of the line (same as `c$`).", {
    text: ["foo |bar baz"],
  }),
  e("n", "s", "Substitute: delete the character under the cursor and enter Insert mode.", {
    text: ["c|at"],
  }),
  e("n", "S", "Substitute the whole line (same as `cc`).", { text: ["  old |line"] }),
  e("n", "x", "Delete the character under the cursor (`3x`: three characters).", {
    text: ["hel|lo"],
  }),
  e("n", "X", "Delete the character before the cursor (like Backspace).", { text: ["hel|lo"] }),
  e("n", "r", "Replace the character under the cursor with the next one you type: `r{char}`.", {
    text: ["c|at"],
    keys: "ru",
  }),
  e("n", "R", "Enter Replace mode: typed text overwrites instead of inserting.", {
    text: ["|cat dog"],
    keys: "Rbird",
  }),
  e("n", "y", "Yank (copy) operator: `y{motion}`, e.g. `yw`, `yiw`, `yap`. Paste it with `p`.", {
    text: ["foo |bar baz"],
    keys: "yiw",
  }),
  e("n", "yy", "Yank the whole line.", { text: ["o|ne", "two"] }),
  e("n", "Y", "Yank from the cursor to the end of the line (Neovim default; Vim yanks the line).", {
    text: ["foo |bar baz"],
  }),
  e("n", "p", "Put (paste) the register after the cursor, or below the line for linewise text.", {
    text: ["fo|o baz"],
    reg: " bar",
  }),
  e("n", "P", "Put the register before the cursor, or above the line for linewise text.", {
    text: ["foo |baz"],
    reg: "bar ",
  }),
  e("n", "gp", "Like `p` but leaves the cursor just after the pasted text.", {
    text: ["fo|o baz"],
    reg: " bar",
  }),
  e("n", "u", "Undo the last change (`3u`: three changes).", { text: ["hel|lo"], setup: "x" }),
  e("n", "<C-r>", "Redo a change you undid.", { text: ["hel|lo"], setup: "xu" }),
  e("n", ".", "Repeat the last change at the cursor. The most useful key in Vim.", {
    text: ["|foo foo foo"],
    setup: "cwbar<Esc>w",
  }),
  e("n", "J", "Join the next line onto this one, with one space between.", {
    text: ["local x =|", "    42"],
  }),
  e("n", "gJ", "Join the next line onto this one without adding or removing spaces.", {
    text: ["foo|", "bar"],
  }),
  e("n", "~", "Toggle the case of the character under the cursor and move right.", {
    text: ["|hello"],
    keys: "~~~",
  }),
  e("n", "g~", "Toggle case operator: `g~{motion}`, e.g. `g~iw`.", {
    text: ["|hello World"],
    keys: "g~iw",
  }),
  e("n", "gu", "Lowercase operator: `gu{motion}`, e.g. `guiw`.", {
    text: ["|HELLO world"],
    keys: "guiw",
  }),
  e("n", "gU", "Uppercase operator: `gU{motion}`, e.g. `gUiw`.", {
    text: ["|hello world"],
    keys: "gUiw",
  }),
  e("n", "g?", "ROT13 operator: `g?{motion}`.", { text: ["|hello"], keys: "g?iw" }),
  e("n", ">", "Indent operator: `>{motion}`; `>>` indents the current line by 'shiftwidth'.", {
    text: ["i|f ok then"],
    keys: ">>",
  }),
  e("n", "<", "Dedent operator: `<{motion}`; `<<` dedents the current line.", {
    text: ["    i|f ok then"],
    keys: "<<",
  }),
  e("n", "=", "Re-indent operator: `={motion}`; `==` fixes the current line, `gg=G` the file.", {
    text: ["if (ok) {", "pr|int(1);", "}"],
    keys: "==",
  }),
  e("n", "<C-a>", "Add 1 to the number under or after the cursor (`5<C-a>` adds 5).", {
    text: ["count = |41"],
  }),
  e("n", "<C-x>", "Subtract 1 from the number under or after the cursor.", {
    text: ["count = |43"],
  }),
  e("n", "gcc", "Toggle a comment on the current line (Neovim built-in).", {
    text: ["pr|int(x)"],
  }),
  e("n", "gc", "Comment operator: `gc{motion}`, e.g. `gcap` comments a paragraph.", {
    text: ["|a = 1", "b = 2"],
    keys: "gcj",
  }),
  e("n", "[<Space>", "Add a blank line above the cursor line (Neovim 0.11+).", {
    text: ["one", "t|wo"],
  }),
  e("n", "]<Space>", "Add a blank line below the cursor line (Neovim 0.11+).", {
    text: ["o|ne", "two"],
  }),

  // ── other normal-mode commands ─────────────────────────────────────────────────────────────
  e(
    "n",
    "q",
    "Record a macro into a register: `qa`, then your keys, then `q` to stop. Play it with `@a`.",
  ),
  e("n", "@", "Play a macro from a register: `@a`. `@@` replays the last one; `5@a` five times."),
  e("n", "Q", "Replay the last recorded macro (Neovim default)."),
  e("n", "m", "Set a mark at the cursor: `ma` (local) or `mA` (global, across files)."),
  e("n", ":", "Open the command line to run an Ex command, e.g. `:w`, `:s/a/b/g`, `:help`."),
  e("n", "<C-o>", "Jump back to the previous position in the jump list (after `G`, `/`, `gd`…)."),
  e("n", "<Tab>", "Jump forward in the jump list (same key as `<C-i>`)."),
  e("n", "<C-d>", "Scroll down half a screen; the cursor moves with it."),
  e("n", "<C-u>", "Scroll up half a screen."),
  e("n", "<C-f>", "Scroll forward one full screen."),
  e("n", "<C-b>", "Scroll back one full screen."),
  e("n", "<C-e>", "Scroll the view down one line without moving the cursor."),
  e("n", "<C-y>", "Scroll the view up one line without moving the cursor."),
  e("n", "zz", "Scroll so the cursor line is in the middle of the window."),
  e("n", "zt", "Scroll so the cursor line is at the top of the window."),
  e("n", "zb", "Scroll so the cursor line is at the bottom of the window."),
  e("n", "za", "Toggle the fold under the cursor open/closed."),
  e("n", "zR", "Open every fold in the buffer."),
  e("n", "zM", "Close every fold in the buffer."),
  e("n", "gv", "Reselect the last Visual selection."),
  e("n", "gi", "Go back to where you last left Insert mode and start inserting there."),
  e("n", "gx", "Open the URL or file path under the cursor with your system's opener."),
  e("n", "gf", "Edit the file whose name is under the cursor."),
  e("n", "gd", "Go to the local definition of the word under the cursor (LSP overrides this)."),
  e(
    "n",
    "K",
    "Look up the word under the cursor: LSP hover when a server is attached, else `:help`/man.",
  ),
  e("n", "ZZ", "Write the file if changed and close the window (like `:x`)."),
  e("n", "ZQ", "Close the window without saving (like `:q!`)."),
  e("n", "<C-w>", "Window commands prefix: split, move between, resize and close windows."),
  e("n", "<C-w>s", "Split the window horizontally (same file twice, one above the other)."),
  e("n", "<C-w>v", "Split the window vertically (side by side)."),
  e("n", "<C-w>w", "Move to the next window."),
  e("n", "<C-w>q", "Close the current window (quits Neovim if it's the last)."),
  e("n", "<C-w>o", "Close every other window, keeping only this one."),
  e("n", "<C-w>=", "Make all windows the same size."),
  e("n", "<C-^>", "Switch to the alternate (previously edited) file."),
  e("n", "<C-g>", "Show the file name, position and line count."),
  e("n", "grn", "Rename the symbol under the cursor across the project (LSP)."),
  e("n", "gra", "Show code actions for the cursor position (LSP)."),
  e("n", "grr", "List references to the symbol under the cursor (LSP)."),
  e("n", "gri", "Go to the implementation of the symbol under the cursor (LSP)."),
  e("n", "gO", "List the symbols in this document (LSP)."),
  e("n", "]d", "Jump to the next diagnostic (error, warning…) in the buffer."),
  e("n", "[d", "Jump to the previous diagnostic in the buffer."),
  e(
    "n",
    "<C-l>",
    "Clear the search highlighting (`:nohlsearch`), refresh diffs, then redraw the screen.",
  ),
  e("n", "]t", "Jump to the next matching tag (`:tnext`), after a tag jump like `<C-]>`."),
  e("n", "[t", "Jump to the previous matching tag (`:tprevious`)."),
  e("n", "]T", "Jump to the last matching tag (`:tlast`)."),
  e("n", "[T", "Jump to the first matching tag (`:trewind`)."),

  // ── visual mode ────────────────────────────────────────────────────────────────────────────
  e("x", "d", "Delete the selection.", { text: ["foo |bar baz"], setup: "viw" }),
  e("x", "x", "Delete the selection (same as `d`).", { text: ["foo |bar baz"], setup: "viw" }),
  e("x", "y", "Yank (copy) the selection.", { text: ["foo |bar baz"], setup: "viw" }),
  e("x", "c", "Delete the selection and enter Insert mode.", {
    text: ["foo |bar baz"],
    setup: "viw",
  }),
  e("x", "p", "Replace the selection with the register (the replaced text goes into it).", {
    text: ["foo |bar baz"],
    setup: "viw",
    reg: "qux",
  }),
  e("x", "P", "Replace the selection with the register, keeping the register unchanged.", {
    text: ["foo |bar baz"],
    setup: "viw",
    reg: "qux",
  }),
  e("x", "o", "Jump to the other end of the selection so you can extend it the other way.", {
    text: ["foo |bar baz"],
    setup: "viw",
  }),
  e("x", ">", "Indent the selected lines.", { text: ["|a", "b"], setup: "Vj" }),
  e("x", "<", "Dedent the selected lines.", { text: ["  |a", "  b"], setup: "Vj" }),
  e("x", "u", "Lowercase the selection.", { text: ["|HELLO World"], setup: "viw" }),
  e("x", "U", "Uppercase the selection.", { text: ["|hello world"], setup: "viw" }),
  e("x", "~", "Toggle case of the selection.", { text: ["|Hello world"], setup: "viw" }),
  e("x", "J", "Join the selected lines.", { text: ["|a", "b", "c"], setup: "Vj" }),
  e("x", "r", "Replace every selected character with the next one you type: `r{char}`.", {
    text: ["foo |bar baz"],
    setup: "viw",
    keys: "r-",
  }),
  e("x", "gc", "Toggle comments on the selected lines.", {
    text: ["|a = 1", "b = 2"],
    setup: "Vj",
  }),
  e("x", "I", "Blockwise: insert the same text before the block on every line.", {
    text: ["|a", "b", "c"],
    setup: "<C-v>jj",
    keys: "I- <Esc>",
  }),
  e("x", "A", "Blockwise: append the same text after the block on every line.", {
    text: ["|a", "b", "c"],
    setup: "<C-v>jj",
    keys: "A;<Esc>",
  }),
  e("x", "<C-a>", "Increment every number in the selection.", {
    text: ["|1", "1", "1"],
    setup: "Vjj",
  }),
  e("x", "g<C-a>", "Increment numbers as a sequence: 1, 2, 3…", {
    text: ["|0", "0", "0"],
    setup: "Vjj",
  }),
  e("x", "iw", "Select the inner word (extends the selection).", {
    text: ["foo b|ar baz"],
    setup: "v",
  }),
  e("x", "aw", "Select a word plus its trailing space.", { text: ["foo b|ar baz"], setup: "v" }),
  e("x", "ip", "Select the inner paragraph.", { text: ["a|1", "a2", "", "b"], setup: "v" }),
  e("x", "i(", "Select inside parentheses.", { text: ["f(a, |b)"], setup: "v" }),
  e("x", "i{", "Select inside braces.", { text: ["x = { a, |b }"], setup: "v" }),
  e("x", 'i"', "Select inside double quotes.", { text: ['s = "hel|lo"'], setup: "v" }),
  e("x", "<Esc>", "Leave Visual mode."),

  // ── text objects (operator-pending) ────────────────────────────────────────────────────────
  e("o", "iw", "Inner word: the word under the cursor. `diw` deletes it, `ciw` changes it.", {
    text: ["foo b|ar baz"],
    keys: "diw",
  }),
  e("o", "aw", "A word: the word plus surrounding space. `daw` removes it cleanly.", {
    text: ["foo b|ar baz"],
    keys: "daw",
  }),
  e("o", "iW", "Inner WORD: the whitespace-separated WORD under the cursor.", {
    text: ["x foo.b|ar y"],
    keys: "diW",
  }),
  e("o", "ip", "Inner paragraph: the lines up to the blank lines.", {
    text: ["a|1", "a2", "", "b"],
    keys: "dip",
  }),
  e("o", "ap", "A paragraph, including the blank line after it.", {
    text: ["a|1", "a2", "", "b"],
    keys: "dap",
  }),
  e("o", "is", "Inner sentence.", { text: ["One. Two |three. Four."], keys: "dis" }),
  e("o", "i(", "Inside parentheses. `ci(` rewrites the arguments of a call.", {
    text: ["f(a, |b)"],
    keys: "ci(",
  }),
  e("o", "a(", "A parenthesized block, parentheses included.", {
    text: ["f(a, |b)"],
    keys: "da(",
  }),
  e("o", "i{", "Inside braces.", { text: ["x = { a, |b }"], keys: "di{" }),
  e("o", "a{", "A braced block, braces included.", { text: ["x = { a, |b }"], keys: "da{" }),
  e("o", "i[", "Inside square brackets.", { text: ["t[|key]"], keys: "di[" }),
  e("o", "a[", "A bracketed block, brackets included.", { text: ["t[|key]"], keys: "da[" }),
  e("o", "i'", "Inside single quotes.", { text: ["s = 'hel|lo'"], keys: "ci'" }),
  e("o", "a'", "A single-quoted string, quotes included.", { text: ["s = 'hel|lo'"], keys: "da'" }),
  e("o", "it", "Inside an HTML/XML tag.", { text: ["<b>hel|lo</b>"], keys: "dit" }),
  e("o", "at", "A whole tag block, tags included.", { text: ["x <b>hel|lo</b>"], keys: "dat" }),

  // ── insert mode ────────────────────────────────────────────────────────────────────────────
  e("i", "<Esc>", "Leave Insert mode (the cursor steps back one character).", {
    text: ["hel|lo"],
    setup: "i",
  }),
  e("i", "<C-w>", "Delete the word before the cursor.", { text: ["foo bar|"], setup: "A" }),
  e("i", "<C-u>", "Delete everything typed before the cursor on this line.", {
    text: ["foo bar|"],
    setup: "A",
  }),
  e("i", "<C-h>", "Delete the character before the cursor (Backspace).", {
    text: ["hello|"],
    setup: "A",
  }),
  e("i", "<C-t>", "Indent the current line by one 'shiftwidth', staying in Insert mode.", {
    text: ["fo|o"],
    setup: "i",
  }),
  e("i", "<C-d>", "Dedent the current line by one 'shiftwidth'.", {
    text: ["    fo|o"],
    setup: "i",
  }),
  e("i", "<C-r>", 'Insert the contents of a register: `<C-r>"` pastes the last yank/delete.', {
    text: ["x = |"],
    setup: "A",
    reg: "42",
    keys: '<C-r>"',
  }),
  e("i", "<C-o>", "Run one Normal-mode command, then return to Insert mode: `<C-o>zz`."),
  e("i", "<C-a>", "Insert the text you typed in the previous Insert session again."),
  e("i", "<C-e>", "Insert the character below the cursor.", {
    text: ["|", "abc"],
    setup: "i",
    keys: "<C-e><C-e>",
  }),
  e("i", "<C-y>", "Insert the character above the cursor.", {
    text: ["abc", "|"],
    setup: "i",
    keys: "<C-y><C-y>",
  }),
  e("i", "<C-n>", "Complete the word from words in open buffers (next match)."),
  e("i", "<C-p>", "Complete the word from words in open buffers (previous match)."),
  e("i", "<C-v>", "Insert the next key literally, e.g. `<C-v><Tab>` for a real tab."),
  e("i", "<C-k>", "Insert a digraph: `<C-k>e:` gives ë."),
  e("i", "<C-j>", "Start a new line (like Enter).", { text: ["foo |bar"], setup: "i" }),
  e("i", "<CR>", "Start a new line.", { text: ["foo |bar"], setup: "i" }),
  e("i", "<BS>", "Delete the character before the cursor.", { text: ["hello|"], setup: "A" }),

  // ── command / terminal ─────────────────────────────────────────────────────────────────────
  e(
    "c",
    "<C-r>",
    "Insert a register into the command line: `<C-r><C-w>` inserts the word under the cursor.",
  ),
  e("c", "<C-f>", "Open the command-line window to edit the command (and history) like a buffer."),
  e("c", "<Tab>", "Complete the command, file name or option."),
  e("t", "<C-\\><C-n>", "Leave terminal mode and go to Normal mode in the terminal buffer."),
];

const specs: Spec[] = [
  ...BASE.map((s) => (s.text ? s : { ...s, ...FILL[`${s.mode} ${s.lhs}`] })),
  ...MORE,
  ...ASTRO,
  ...BETTER_ESCAPE,
  ...VISUAL,
].map((s) => (s.text ? { ...s, keys: s.keys ?? s.lhs } : s));

export default specs;
