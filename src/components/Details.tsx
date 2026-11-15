import { For, Show } from "solid-js";
import { useHoveredEntry } from "~/hooks/useLayer";
import { shortDesc, stripIcons } from "~/lib/utils";
import { app } from "~/store";
import { MapDetail } from "./MapDetail";
import { Panel } from "./Panel";
import { Badge } from "./ui/Badge";
import { Kbd } from "./ui/Kbd";

/**
 * The selected mapping stays put while you hover around; hovering only fills a one-line preview
 * above it. With nothing selected, the hovered key gets the full details.
 */
export function Details() {
  const { state, actions } = app;
  const hovered = useHoveredEntry();
  const hoverSummary = () => {
    const h = hovered.entry();
    if (!h) return "";
    return (
      stripIcons(h.group) ||
      shortDesc(h.exact[0]) ||
      (h.children ? `${h.children} mappings continue` : "")
    );
  };
  return (
    <Panel
      title="Details"
      aside={
        <Show when={state.selected()}>
          <button
            type="button"
            class="rounded-sm px-1.5 text-xs text-muted-foreground hover:bg-accent"
            onClick={() => actions.select(null)}
            title="Unpin the selected key so hovering shows full details again"
          >
            Unpin ✕
          </button>
        </Show>
      }
    >
      <div class="space-y-3 p-3 text-sm">
        <Show
          when={state.selected()}
          fallback={
            <Show
              when={hovered.entry()}
              fallback={
                <p class="text-muted-foreground">
                  Hover a key to see what it does, click it to pin it here. Purple keys open a
                  deeper layer (like <Kbd>Leader</Kbd>); the other colors show where a mapping comes
                  from (see the legend).
                </p>
              }
            >
              {(h) => (
                <>
                  <div class="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Key</span>
                    <span class="font-mono text-foreground">{hovered.path()}</span>
                    <Show when={h().group}>
                      <Badge variant="group">{stripIcons(h().group)}</Badge>
                    </Show>
                    <Show when={h().children}>
                      <span>· {h().children} mappings continue (click to open)</span>
                    </Show>
                  </div>
                  <For each={h().exact}>{(m) => <MapDetail map={m} />}</For>
                </>
              )}
            </Show>
          }
        >
          {(m) => (
            <>
              {/* fixed height, so hovering never moves the pinned details */}
              <p
                class="flex h-5 items-center gap-2 truncate text-xs text-muted-foreground"
                data-testid="hover-preview"
              >
                <Show when={hovered.entry() && hovered.selectedElsewhere()} fallback="Pinned">
                  <span>Hover</span>
                  <span class="font-mono text-foreground">{hovered.path()}</span>
                  <span class="truncate">{hoverSummary()}</span>
                </Show>
              </p>
              <div class="rounded-lg ring-2 ring-primary/60" data-testid="selected-detail">
                <MapDetail map={m()} />
              </div>
            </>
          )}
        </Show>
      </div>
    </Panel>
  );
}
