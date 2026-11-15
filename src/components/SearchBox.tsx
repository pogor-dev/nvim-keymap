import { For, Show } from "solid-js";
import { useSearchBox } from "~/hooks/useSearchBox";
import { SOURCE_LABEL } from "~/lib/model";
import type { Keymap } from "~/lib/types";
import { cn, stripIcons } from "~/lib/utils";
import { app } from "~/store";
import { KeyChips } from "./KeyChips";
import { CatDot } from "./Legend";
import { Badge } from "./ui/Badge";
import { Kbd } from "./ui/Kbd";

export function SearchBox() {
  let input!: HTMLInputElement;
  const search = useSearchBox(() => input);

  return (
    <div class="relative w-full">
      <div class="flex h-11 items-center gap-2 rounded-xl border bg-card px-3 focus-within:ring-2 focus-within:ring-ring">
        <SearchIcon />
        <input
          ref={input}
          value={search.query()}
          onInput={(e) => search.setQuery(e.currentTarget.value)}
          onFocus={search.onFocus}
          onBlur={search.onBlur}
          onKeyDown={search.onKeyDown}
          placeholder='Search keymaps: "find files", "<leader>b", "m:n", "p:copilot"'
          class="size-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          aria-label="Search keymaps"
          data-search
        />
        <span class="hidden sm:contents">
          <Kbd>Ctrl K</Kbd>
        </span>
      </div>

      <Show when={search.open()}>
        <div class="absolute top-12 z-40 max-h-[60vh] w-full overflow-y-auto rounded-xl border bg-card p-1 shadow-2xl">
          <Show
            when={search.results().length}
            fallback={<p class="p-4 text-sm text-muted-foreground">No keymaps match.</p>}
          >
            <For each={search.results()}>
              {(m, i) => (
                <ResultRow
                  map={m}
                  active={i() === search.active()}
                  onChoose={() => search.choose(m)}
                  onHover={() => search.setActive(i())}
                />
              )}
            </For>
          </Show>
          <p class="border-t px-3 py-1.5 text-[11px] text-muted-foreground">
            Filters: <code>m:n</code> mode, <code>p:name</code> plugin, <code>src:builtin</code>{" "}
            source. Synonyms are expanded (close → delete, find → search…).
          </p>
        </div>
      </Show>
    </div>
  );
}

function ResultRow(props: {
  map: Keymap;
  active: boolean;
  onChoose: () => void;
  onHover: () => void;
}) {
  const { state } = app;
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()} // keep focus in the input until the click lands
      onClick={() => props.onChoose()}
      onMouseEnter={() => props.onHover()}
      class={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm",
        props.active && "bg-accent",
      )}
    >
      <CatDot map={props.map} />
      <Badge variant="secondary" class="w-5 justify-center font-mono">
        {props.map.mode}
      </Badge>
      <span class="w-40 shrink-0">
        <KeyChips keys={props.map.keys} leader={state.leader()} />
      </span>
      <span class="min-w-0 flex-1 truncate">
        {stripIcons(props.map.desc) || <span class="text-muted-foreground">{props.map.rhs}</span>}
      </span>
      <Show when={props.map.group}>
        <Badge variant="group">group</Badge>
      </Show>
      <span class="hidden shrink-0 text-xs text-muted-foreground md:inline">
        {props.map.plugin ?? SOURCE_LABEL[props.map.source]}
      </span>
    </button>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      class="size-4 shrink-0 text-muted-foreground"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
