import { For, Show } from "solid-js";
import { categorize, CATEGORIES, catFill } from "~/lib/category";
import {
  countNote,
  exampleFor,
  examplesLoaded,
  noPreviewReason,
  type Example,
} from "~/lib/examples";
import { SOURCE_LABEL } from "~/lib/model";
import type { Keymap } from "~/lib/types";
import { stripIcons } from "~/lib/utils";
import { app } from "~/store";
import { ExampleView, Explain } from "./Example";
import { KeyChips } from "./KeyChips";
import { CatDot } from "./Legend";
import { Badge } from "./ui/Badge";

/** `10k`, or `y2w` when the count was typed after the operator. */
const countedLhs = (m: Keymap, n: string, afterOp: boolean) =>
  afterOp && m.operator ? `${m.operator}${n}${m.lhs.slice(m.operator.length)}` : `${n}${m.lhs}`;

/** The count an example was recorded with (`3` in `y3w`). */
const recordedCount = (ex: Example) => /\d+/.exec(ex.keys ?? "")?.[0];

/** Everything known about one mapping: badges, description, example, command, source. */
export function MapDetail(props: { map: Keymap }) {
  const { state } = app;
  const category = () => CATEGORIES.find((c) => c.id === categorize(props.map))!;
  const example = () => exampleFor(props.map);
  /** The count typed before this key, when the key takes one. */
  const withCount = () =>
    state.count() &&
    !props.map.group &&
    ["n", "v", "x", "o"].includes(props.map.mode) &&
    !/^[0-9]$/.test(props.map.lhs)
      ? state.count()
      : undefined;
  return (
    <div class="space-y-2 rounded-lg border bg-background/50 p-3">
      <div class="flex flex-wrap items-center gap-2">
        <KeyChips keys={props.map.keys} leader={state.leader()} />
        <Badge variant="secondary" class="font-mono">
          {props.map.mode}
        </Badge>
        <span
          class="inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] leading-none font-medium"
          style={{ background: catFill(category().id) }}
        >
          <CatDot map={props.map} />
          {category().label}
        </span>
        <Badge variant="outline">{SOURCE_LABEL[props.map.source]}</Badge>
      </div>

      <p class="font-medium">
        {stripIcons(props.map.desc) || <span class="text-muted-foreground">No description</span>}
      </p>

      <Show when={withCount()}>
        {(n) => (
          <div
            class="space-y-2 rounded-md border border-primary/30 bg-primary/5 p-2"
            data-testid="count-example"
          >
            <p class="text-xs">
              <span class="font-mono font-semibold">
                {countedLhs(props.map, n(), state.countAfterOp())}
              </span>
              <span class="text-muted-foreground">
                {" "}
                · <Explain text={countNote(props.map, example(), n())} />
              </span>
            </p>
            <Show when={example()?.count}>
              {(ex) => (
                <>
                  <Show when={recordedCount(ex()) !== n()}>
                    <p class="text-xs text-muted-foreground">
                      Recorded with a count of {recordedCount(ex())}:
                    </p>
                  </Show>
                  <ExampleView ex={ex()} hideExplain />
                </>
              )}
            </Show>
          </div>
        )}
      </Show>

      <Show
        when={example()}
        fallback={<p class="text-xs text-muted-foreground">{category().hint}.</p>}
      >
        {(ex) => (
          <>
            <ExampleView ex={ex()} />
            <For each={ex().more}>
              {(more) => (
                <div class="border-t pt-2" data-testid="example-more">
                  <ExampleView ex={more} />
                </div>
              )}
            </For>
          </>
        )}
      </Show>

      <Show when={!props.map.group && examplesLoaded() && !example()?.before}>
        <p class="text-xs text-muted-foreground" data-testid="no-preview">
          No before/after preview: {noPreviewReason(props.map)}
        </p>
      </Show>

      <Show when={props.map.rhs}>
        <div class="space-y-1">
          <p class="text-xs text-muted-foreground">Runs</p>
          <pre class="overflow-x-auto rounded-md bg-muted px-2 py-1.5 font-mono text-xs whitespace-pre-wrap">
            {props.map.rhs}
          </pre>
        </div>
      </Show>

      <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
        <dt>lhs</dt>
        <dd class="font-mono">{props.map.lhs}</dd>
        <Show when={props.map.plugin}>
          <dt>plugin</dt>
          <dd>{props.map.plugin}</dd>
        </Show>
      </dl>
    </div>
  );
}
