import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { useLayerEntries } from "~/hooks/useLayer";
import { tokenId } from "~/lib/keys";
import type { LayerEntry } from "~/lib/model";
import { clsx } from "clsx";
import { shortDesc, stripIcons } from "~/lib/utils";
import { app } from "~/store";
import { KeyChips } from "./KeyChips";
import { CatDot } from "./Legend";
import { Panel } from "./Panel";
import { Badge } from "./ui/Badge";

/** Rows drawn per step while the list first fills in (each step stays a short task). */
const BATCH = 30;

/** All mappings continuing from the current prefix, including other modifier combos. */
export function LayerList() {
  const entries = useLayerEntries();
  // The root layer has ~160 rows; drawing them all in one go is the biggest chunk of startup work
  // on a slow phone. Nothing here (not even the count) is worked out in the first render; the rows
  // then come a batch per task once the keyboard has painted.
  const [limit, setLimit] = createSignal(0);
  onMount(() => {
    let timer: ReturnType<typeof setTimeout>;
    const more = () => {
      if (limit() >= entries().length) return setLimit(Infinity);
      setLimit((n) => n + BATCH);
      timer = setTimeout(more, 0);
    };
    timer = setTimeout(more, 0);
    onCleanup(() => clearTimeout(timer));
  });
  return (
    <Panel
      title="This layer"
      aside={
        <Show when={limit() > 0}>
          <span class="text-xs text-muted-foreground">{entries().length} keys</span>
        </Show>
      }
    >
      <div class="p-1">
        <Show
          when={limit() === 0 || entries().length}
          fallback={<p class="p-4 text-sm text-muted-foreground">Nothing mapped here.</p>}
        >
          <For each={limit() ? entries().slice(0, limit()) : []}>
            {(e) => <LayerRow entry={e} />}
          </For>
        </Show>
      </div>
    </Panel>
  );
}

function LayerRow(props: { entry: LayerEntry }) {
  const { state, actions } = app;
  const id = () => tokenId(props.entry.token);
  const map = () => props.entry.exact[0];
  const label = () => stripIcons(props.entry.group) || shortDesc(map());
  return (
    <button
      type="button"
      onClick={() => actions.pressToken(props.entry.token)}
      onMouseEnter={() => actions.hover(id())}
      class={clsx(
        "flex min-h-9 w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-accent sm:gap-3 sm:px-3",
        !!state.selected() && props.entry.exact.some((m) => m.id === state.selected()!.id)
          ? "bg-accent ring-1 ring-primary/60"
          : state.hoverId() === id() && "bg-accent/60",
      )}
    >
      <Show when={map()} fallback={<span class="size-2.5 shrink-0 rounded-sm bg-group" />}>
        {(m) => <CatDot map={m()} />}
      </Show>
      <span class="w-16 shrink-0 sm:w-24">
        <KeyChips
          keys={[props.entry.token]}
          leader={state.prefix().length ? undefined : state.leader()}
        />
      </span>
      <span class="min-w-0 flex-1 truncate">
        {label() ||
          (map()?.rhs ? (
            <span class="font-mono text-xs text-muted-foreground">{map()!.rhs}</span>
          ) : (
            <span class="text-muted-foreground">prefix</span>
          ))}
      </span>
      <Show when={props.entry.children > 0}>
        <Badge variant="group">+{props.entry.children}</Badge>
      </Show>
    </button>
  );
}
