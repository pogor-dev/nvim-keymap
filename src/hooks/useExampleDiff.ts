import { createMemo } from "solid-js";
import { changedLines, diffLines, type Example } from "~/lib/examples";

/** Line diff between an example's before and after buffers, plus which lines to highlight. */
export function useExampleDiff(ex: () => Example) {
  const diff = createMemo(() => {
    const { before, after } = ex();
    return before && after ? diffLines(before.lines, after.lines) : [];
  });
  const changed = createMemo(() => changedLines(diff()));
  return {
    diff,
    changed,
    textChanged: () => diff().some((d) => d.op !== " "),
  };
}
