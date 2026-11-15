import { For } from "solid-js";
import { useCategoryCounts } from "~/hooks/useLayer";
import { categorize, CATEGORIES, catColor, catFill } from "~/lib/category";
import type { Keymap } from "~/lib/types";
import { cn } from "~/lib/utils";
import { app } from "~/store";

/** Small colored square for a mapping's category. */
export function CatDot(props: { map: Keymap; class?: string }) {
  const c = () => categorize(props.map);
  return (
    <span
      class={cn("inline-block size-2.5 shrink-0 rounded-sm", props.class)}
      style={{ background: catColor(c()) }}
      title={CATEGORIES.find((x) => x.id === c())?.label}
    />
  );
}

/** Category legend; each chip toggles that category on the keyboard, lists and search. */
export function Legend() {
  const { state, actions } = app;
  const counts = useCategoryCounts();
  return (
    <div class="flex flex-wrap items-center gap-1.5">
      <For each={CATEGORIES}>
        {(c) => {
          const off = () => state.hidden().includes(c.id);
          return (
            <button
              type="button"
              title={`${c.hint}. Click to ${off() ? "show" : "hide"}.`}
              aria-pressed={!off()}
              onClick={() => actions.toggleCategory(c.id)}
              class={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition-opacity hover:bg-accent",
                off() && "line-through opacity-45",
              )}
              style={{ background: off() ? undefined : catFill(c.id) }}
            >
              <span class="size-2.5 rounded-sm" style={{ background: catColor(c.id) }} />
              {c.label}
              <span class="text-[10px] text-muted-foreground">{counts()[c.id]}</span>
            </button>
          );
        }}
      </For>
      <span class="ml-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <span class="size-2.5 rounded-sm bg-group" /> opens a layer
      </span>
    </div>
  );
}
