import { For } from "solid-js";
import { TABS } from "~/lib/model";
import { app } from "~/store";
import { ToggleGroup, ToggleGroupItem } from "./ui/ToggleGroup";

/** Normal / Insert / Visual … tabs with their mapping counts. */
export function ModeTabs() {
  const { state, actions } = app;
  return (
    <div class="flex flex-wrap items-center gap-3">
      <ToggleGroup aria-label="Mode" value={state.tabId()} onChange={(v) => actions.setTabId(v)}>
        <For each={TABS}>
          {(t) => (
            <ToggleGroupItem value={t.id}>
              {t.label}
              <span class="text-[10px] text-foreground/70">{state.tabCounts()[t.id]}</span>
            </ToggleGroupItem>
          )}
        </For>
      </ToggleGroup>
    </div>
  );
}
