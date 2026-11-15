import { For, Match, Show, Switch } from "solid-js";
import { useKeyCap } from "~/hooks/useKeyCap";
import { useModCounts } from "~/hooks/useModCap";
import { catColor } from "~/lib/category";
import { cn } from "~/lib/utils";
import { app } from "~/store";
import { capLabel, MAIN, NAV, type KeyDef } from "~/lib/keyboard-layout";

const keyWidth = (def: KeyDef) => `calc(var(--u) * ${def.w ?? 1} - var(--gap))`;

function Cap(props: { def: KeyDef }) {
  return (
    <Switch fallback={<KeyCap def={props.def} />}>
      <Match when={props.def.spacer}>
        <div style={{ width: keyWidth(props.def) }} class="shrink-0" />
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
      class={cn(
        "flex h-(--kh) shrink-0 items-end rounded-md border-b-4 border-key-edge bg-key/70 p-1.5 text-left text-[clamp(9px,1cqw,12px)] font-medium text-muted-foreground transition-colors",
        props.def.mod && "hover:bg-accent",
        count() > 0 && !active() && "bg-key-group text-foreground hover:bg-key-group/80",
        active() && "border-primary/60 bg-primary text-primary-foreground hover:bg-primary",
        props.def.inert && "opacity-40",
      )}
      title={count() ? `${count()} mappings with ${props.def.label}` : undefined}
      data-mod-count={count()}
    >
      <span class="flex w-full items-end justify-between gap-1">
        {props.def.label}
        <Show when={count() > 0 && !active()}>
          <span class="text-[clamp(8px,0.9cqw,11px)] leading-none font-semibold text-group">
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
      class={cn(
        "group relative flex h-(--kh) shrink-0 flex-col overflow-hidden rounded-md border-b-4 border-key-edge bg-key p-1.5 text-left transition-transform hover:-translate-y-px active:translate-y-0.5 active:border-b-2",
        !cap.mapped() && "text-muted-foreground/60",
        cap.hovered() && !cap.selected() && "ring-1 ring-foreground/40",
        cap.selected() && "ring-2 ring-primary ring-offset-1 ring-offset-background",
      )}
    >
      <Show when={cap.category()}>
        {(c) => (
          <span class="absolute inset-x-0 top-0 h-[3px]" style={{ background: catColor(c()) }} />
        )}
      </Show>
      <div class="flex w-full items-start justify-between gap-1">
        <span class="font-mono text-[clamp(10px,1.25cqw,15px)] leading-none font-semibold">
          {capLabel(props.def, state.mods.shift)}
        </span>
        <Show when={cap.isLeader()}>
          <span class="rounded bg-group px-1 text-[9px] leading-tight font-bold text-background">
            LEADER
          </span>
        </Show>
        <Show when={cap.children() > 0 && !cap.isLeader()}>
          <span class="text-[clamp(8px,0.9cqw,11px)] leading-none font-semibold text-group">
            +{cap.children()}
          </span>
        </Show>
      </div>
      <span class="mt-auto line-clamp-2 hidden w-full text-[clamp(8px,0.82cqw,11px)] leading-tight break-words text-foreground/85 @3xl:block">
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
          <div class={cn("flex gap-(--gap)", i() === 0 && "mb-[calc(var(--gap)*2)]")}>
            <For each={row}>{(def) => <Cap def={def} />}</For>
          </div>
        )}
      </For>
    </div>
  );
}

export function Keyboard() {
  return (
    <div class="@container w-full">
      <div class="mx-auto flex w-fit gap-[calc(var(--u)*0.5)] rounded-2xl border bg-card/60 p-[calc(var(--u)*0.25)] shadow-inner [--gap:calc(var(--u)*0.07)] [--kh:calc(var(--u)*0.93)] [--u:min(4.2rem,calc((100cqw-2rem)/19.1))]">
        <Rows rows={MAIN} units={15} />
        <Rows rows={NAV} units={3} />
      </div>
    </div>
  );
}
