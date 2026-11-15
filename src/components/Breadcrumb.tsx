import { For, Show } from "solid-js";
import { useBreadcrumb } from "~/hooks/useLayer";
import { tokenLabel } from "~/lib/keys";
import { cn } from "~/lib/utils";
import { app } from "~/store";
import { Badge } from "./ui/Badge";
import { Kbd } from "./ui/Kbd";

/** Mode › prefix keys path, clickable to go back up, plus the active modifier layers. */
export function Breadcrumb() {
  const { state, actions } = app;
  const crumbs = useBreadcrumb();
  const depth = () => state.prefix().length;

  return (
    <div class="flex min-h-7 flex-wrap items-center gap-2 text-sm">
      <button
        type="button"
        class={cn(
          "rounded-md px-2 py-0.5 font-medium hover:bg-accent",
          depth() === 0 && "bg-accent",
        )}
        onClick={() => actions.goTo(0)}
      >
        {state.tab().label}
      </button>
      <Show when={!state.countAfterOp()}>
        <CountChip />
      </Show>
      <For each={state.prefix()}>
        {(t, i) => (
          <>
            <span class="text-muted-foreground">›</span>
            <button
              type="button"
              class={cn(
                "rounded-md px-1 py-0.5 hover:bg-accent",
                i() === depth() - 1 && "bg-accent",
              )}
              onClick={() => actions.goTo(i() + 1)}
            >
              <Show when={crumbs.isLeader(t, i())} fallback={<Kbd>{tokenLabel(t)}</Kbd>}>
                <Kbd tone="leader">Leader</Kbd>
              </Show>
            </button>
          </>
        )}
      </For>
      <Show when={state.countAfterOp()}>
        <CountChip />
      </Show>
      <Show when={depth()}>
        <span class="text-xs text-muted-foreground">
          <Kbd>Esc</Kbd> / <Kbd>⌫</Kbd> to go up
        </span>
      </Show>
      <span class="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
        <Show
          when={crumbs.activeMods().length}
          fallback={
            <span class="hidden sm:inline">
              Click Ctrl / Alt / Shift (or hold them) for modifier layers
            </span>
          }
        >
          Showing
          <For each={crumbs.activeMods()}>{(m) => <Badge>{m}</Badge>}</For>
          layer
        </Show>
      </span>
    </div>
  );
}

/** The count being typed (`10` in `10k`, `2` in `y2w`); ✕ or Esc clears it. */
function CountChip() {
  const { state, actions } = app;
  return (
    <Show when={state.count()}>
      <span class="inline-flex items-center gap-1 text-xs" data-testid="count">
        <span class="text-muted-foreground">count</span>
        <Kbd tone="count">{state.count()}</Kbd>
        <button
          type="button"
          class="rounded-sm px-1 text-muted-foreground hover:bg-accent"
          title="Clear the count (Esc)"
          onClick={() => actions.clearCount()}
        >
          ✕
        </button>
      </span>
    </Show>
  );
}
