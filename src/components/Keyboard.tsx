import { createSignal, For, Match, onCleanup, onMount, Show, Switch } from "solid-js";
import { useKeyCap } from "~/hooks/useKeyCap";
import { useModCounts } from "~/hooks/useModCap";
import { catColor } from "~/lib/category";
import { clsx } from "clsx";
import { app } from "~/store";
import { capLabel, MAIN, NAV, type KeyDef } from "~/lib/keyboard-layout";

const keyWidth = (def: KeyDef) => `calc(var(--u) * ${def.w ?? 1} - var(--gap))`;

/**
 * The first paint shows plain key-sized blanks; the real keys (each with its own lookups) then fill
 * in one row per task. Same boxes, so nothing moves, and a slow phone gets several short tasks
 * instead of one long one (long tasks are what Lighthouse's Total Blocking Time counts).
 */
const [rowsReady, setRowsReady] = createSignal(0);
const ROW_COUNT = Math.max(MAIN.length, NAV.length);

function Cap(props: { def: KeyDef; row: number }) {
  return (
    <Switch fallback={<KeyCap def={props.def} />}>
      <Match when={props.def.spacer}>
        <div style={{ width: keyWidth(props.def) }} class="shrink-0" />
      </Match>
      <Match when={rowsReady() <= props.row}>
        <div
          style={{ width: keyWidth(props.def) }}
          class="h-(--kh) shrink-0 rounded-md border-b-4 border-key-edge bg-key/70"
        />
      </Match>
      <Match when={props.def.mod || props.def.inert}>
        <ModCap def={props.def} />
      </Match>
    </Switch>
  );
}

function ModCap(props: { def: KeyDef }) {
  const { state, actions } = app;
  const modCounts = useModCounts();
  const active = () => (props.def.mod ? state.mods[props.def.mod] : false);
  /** Mappings this modifier unlocks in the current layer. */
  const count = () => (props.def.mod ? modCounts()[props.def.mod] : 0);
  return (
    <button
      type="button"
      disabled={props.def.inert}
      onClick={() => props.def.mod && actions.toggleMod(props.def.mod)}
      style={{ width: keyWidth(props.def) }}
      class={clsx(
        "flex h-(--kh) shrink-0 items-end overflow-hidden rounded-md border-b-4 p-1 text-left text-[clamp(9px,1cqw,12px)] font-medium transition-colors @2xl:p-1.5",
        active()
          ? "border-primary/60 bg-primary text-primary-foreground"
          : count() > 0
            ? "border-key-edge bg-key-group text-foreground hover:bg-key-group/80"
            : clsx(
                "border-key-edge bg-key/70 text-muted-foreground",
                props.def.mod && "hover:bg-accent",
              ),
        props.def.inert && "opacity-40",
      )}
      title={count() ? `${count()} mappings with ${props.def.label}` : undefined}
      aria-pressed={props.def.mod ? active() : undefined}
      data-mod-count={count()}
    >
      <span class="flex w-full min-w-0 items-end justify-between gap-1">
        <span class="truncate">{props.def.label}</span>
        <Show when={count() > 0 && !active()}>
          <span class="hidden text-[clamp(8px,0.9cqw,11px)] leading-none font-semibold text-group @2xl:inline">
            +{count()}
          </span>
        </Show>
      </span>
    </button>
  );
}

function KeyCap(props: { def: KeyDef }) {
  const { state } = app;
  const cap = useKeyCap(() => props.def.id);
  return (
    <button
      type="button"
      onClick={() => cap.press()}
      data-selected={cap.selected() || undefined}
      onMouseEnter={() => cap.hover()}
      onFocus={() => cap.hover()}
      title={cap.desc() || undefined}
      style={{ width: keyWidth(props.def), background: cap.background() }}
      class={clsx(
        "group relative flex h-(--kh) shrink-0 flex-col overflow-hidden rounded-md border-b-4 border-key-edge bg-key p-1 text-left transition-transform outline-none hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-ring active:translate-y-0.5 active:border-b-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 @2xl:p-1.5",
        !cap.mapped() && "text-muted-foreground",
        cap.hovered() && !cap.selected() && "ring-1 ring-foreground/40",
        cap.selected() && "ring-2 ring-primary ring-offset-1 ring-offset-background",
      )}
    >
      <Show when={cap.category()}>
        {(c) => (
          <span class="absolute inset-x-0 top-0 h-0.75" style={{ background: catColor(c()) }} />
        )}
      </Show>
      <div class="flex w-full items-start justify-center gap-1 @2xl:justify-between">
        <span class="font-mono text-[clamp(12px,1.25cqw,15px)] leading-none font-semibold">
          {capLabel(props.def, state.mods.shift)}
        </span>
        <Show when={cap.isLeader()}>
          <span class="rounded-sm bg-group px-1 text-[9px] leading-tight font-bold text-background">
            LEADER
          </span>
        </Show>
        <Show when={cap.children() > 0 && !cap.isLeader()}>
          <span class="hidden text-[clamp(8px,0.9cqw,11px)] leading-none font-semibold text-group @2xl:inline">
            +{cap.children()}
          </span>
        </Show>
      </div>
      <span class="mt-auto line-clamp-2 hidden w-full text-[clamp(8px,0.82cqw,11px)] leading-tight hyphens-auto text-foreground/85 @3xl:block">
        {cap.desc()}
      </span>
    </button>
  );
}

function Rows(props: { rows: KeyDef[][]; units: number }) {
  return (
    <div class="flex flex-col gap-(--gap)" style={{ width: `calc(var(--u) * ${props.units})` }}>
      <For each={props.rows}>
        {(row, i) => (
          <div class={clsx("flex gap-(--gap)", i() === 0 && "mb-[calc(var(--gap)*2)]")}>
            <For each={row}>{(def) => <Cap def={def} row={i()} />}</For>
          </div>
        )}
      </For>
    </div>
  );
}

export function Keyboard() {
  onMount(() => {
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      setRowsReady((n) => n + 1);
      if (rowsReady() < ROW_COUNT) timer = setTimeout(next, 0);
    };
    timer = setTimeout(next, 0);
    onCleanup(() => clearTimeout(timer));
  });
  return (
    // Phones get the whole main block edge to edge (it bleeds into the page gutter), with keys at least 24px apart (WCAG 2.5.8) and
    // taller than wide, like a phone keyboard. Only below ~375px does it scroll sideways a little.
    // The nav cluster appears once there is room for it (@3xl).
    <div class="@container -mx-2 px-0.5 sm:mx-0 sm:px-0">
      <div
        class="-mx-1 overflow-x-auto overscroll-x-contain px-1 pb-1"
        role="region"
        aria-label="Keyboard"
        tabIndex={-1}
      >
        <div class="mx-auto flex w-fit gap-[calc(var(--u)*0.5)] [--gap:calc(var(--u)*0.08)] [--kh:max(2.5rem,calc(var(--u)*0.93))] [--u:max(1.5rem,calc(100cqw/15))] @xl:rounded-2xl @xl:border @xl:bg-card/60 @xl:p-[calc(var(--u)*0.25)] @xl:shadow-inner @xl:[--u:calc((100cqw-0.5rem)/15.6)] @3xl:[--u:min(4.2rem,calc((100cqw-2rem)/19.1))]">
          <Rows rows={MAIN} units={15} />
          <div class="hidden @3xl:block">
            <Rows rows={NAV} units={3} />
          </div>
        </div>
      </div>
    </div>
  );
}
