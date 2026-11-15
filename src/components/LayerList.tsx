import { For, Show } from "solid-js";
import { useLayerEntries } from "~/hooks/useLayer";
import { tokenId } from "~/lib/keys";
import type { LayerEntry } from "~/lib/model";
import { cn, shortDesc, stripIcons } from "~/lib/utils";
import { app } from "~/store";
import { KeyChips } from "./KeyChips";
import { CatDot } from "./Legend";
import { Panel } from "./Panel";
import { Badge } from "./ui/Badge";

/** All mappings continuing from the current prefix, including other modifier combos. */
export function LayerList() {
  const entries = useLayerEntries();
  return (
    <Panel
      title="This layer"
      aside={<span class="text-xs text-muted-foreground">{entries().length} keys</span>}
    >
      <div class="p-1">
        <Show
          when={entries().length}
          fallback={<p class="p-4 text-sm text-muted-foreground">Nothing mapped here.</p>}
        >
          <For each={entries()}>{(e) => <LayerRow entry={e} />}</For>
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
      class={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-1.5 text-left text-sm hover:bg-accent",
        state.hoverId() === id() && "bg-accent/60",
        !!state.selected() &&
          props.entry.exact.some((m) => m.id === state.selected()!.id) &&
          "bg-accent ring-1 ring-primary/60",
      )}
    >
      <Show when={map()} fallback={<span class="size-2.5 shrink-0 rounded-sm bg-group" />}>
        {(m) => <CatDot map={m()} />}
      </Show>
      <span class="w-24 shrink-0">
        <KeyChips
          keys={[props.entry.token]}
          leader={state.prefix().length ? undefined : state.leader()}
        />
      </span>
      <span class="min-w-0 flex-1 truncate">
        {label() || <span class="font-mono text-xs text-muted-foreground">{map()?.rhs ?? ""}</span>}
      </span>
      <Show when={props.entry.children > 0}>
        <Badge variant="group">+{props.entry.children}</Badge>
      </Show>
    </button>
  );
}
