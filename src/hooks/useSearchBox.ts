import { createMemo, createSignal } from "solid-js";
import type { Keymap } from "~/lib/types";
import { app } from "~/store";
import { useEventListener } from "./useEventListener";

/** State and keyboard handling for the search box and its results dropdown. */
export function useSearchBox(input: () => HTMLInputElement) {
  const { state, actions } = app;
  const [query, setQueryRaw] = createSignal("");
  const [focused, setFocused] = createSignal(false);
  const [active, setActive] = createSignal(0);

  const results = createMemo(() => (query().trim() ? state.search()(query(), 50) : []));
  const open = () => focused() && !!query().trim();

  const setQuery = (q: string) => {
    setQueryRaw(q);
    setActive(0);
    setFocused(true);
  };

  const choose = (m: Keymap | undefined) => {
    if (!m) return;
    actions.jumpTo(m);
    setFocused(false);
    input().blur();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") setActive((i) => Math.min(i + 1, results().length - 1));
    else if (e.key === "ArrowUp") setActive((i) => Math.max(i - 1, 0));
    else if (e.key === "Enter") choose(results()[active()]);
    else if (e.key === "Escape") {
      if (query()) setQueryRaw("");
      else input().blur();
    } else return;
    e.preventDefault();
  };

  // Ctrl+K / Cmd+K focuses search from anywhere (capture: before the keyboard walker sees it).
  useEventListener(
    window,
    "keydown",
    (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      e.stopPropagation();
      input().focus();
      input().select();
    },
    { capture: true },
  );

  return {
    query,
    setQuery,
    results,
    active,
    setActive,
    open,
    choose,
    onKeyDown,
    onFocus: () => setFocused(true),
    // Delay so a click on a result lands before the list closes.
    onBlur: () => setTimeout(() => setFocused(false), 120),
  };
}
