import { describe, expect, it } from "vitest";
import { leaderTokens, parseKeys, seqId, tokenLabel } from "./keys";

const leader = leaderTokens(" ");
const local = leaderTokens(",");
const ids = (lhs: string) => {
  const t = parseKeys(lhs, leader, local);
  return t ? seqId(t) : null;
};

describe("parseKeys", () => {
  it.each([
    ["gD", "g S-d"],
    ["]b", "] b"],
    ["<C-S>", "C-s"],
    ["<c-s>", "C-s"],
    ["<M-W>", "A-S-w"],
    ["<M-w>", "A-w"],
    ["<S-Tab>", "S-Tab"],
    ["<CR>", "CR"],
    ["<Leader>bd", "Space b d"],
    ["<leader><leader>", "Space Space"],
    ["<LocalLeader>x", ", x"],
    [" ac", "Space a c"],
    ["<C-\\><C-n>", "C-\\ C-n"],
    ["<lt>", "S-,"],
    ["!", "S-1"],
    ["<F5>", "F5"],
  ])("%s -> %s", (lhs, expected) => {
    expect(ids(lhs)).toBe(expected);
  });

  it("reads <NL> as CTRL-J, not Enter (nvim_get_keymap reports <C-J> maps as <NL>)", () => {
    expect(parseKeys("<NL>", [], [])!.map(tokenLabel)).toEqual(["<C-j>"]);
    expect(parseKeys("<S-NL>", [], [])!.map(tokenLabel)).toEqual(["<C-J>"]); // Ctrl+Shift+J
  });

  it("drops <Plug> mappings", () => {
    expect(ids("<Plug>(foo)")).toBeNull();
  });
});

describe("tokenLabel", () => {
  it("renders vim-style labels", () => {
    expect(parseKeys("D", [], [])!.map(tokenLabel)).toEqual(["D"]);
    expect(parseKeys("<C-s>", [], [])!.map(tokenLabel)).toEqual(["<C-s>"]);
    expect(parseKeys("?", [], [])!.map(tokenLabel)).toEqual(["?"]);
    expect(parseKeys("<M-w>", [], [])!.map(tokenLabel)).toEqual(["<M-w>"]);
  });
});
