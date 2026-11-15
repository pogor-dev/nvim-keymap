import { For, Index, Show, type JSX } from "solid-js";
import { useExampleDiff } from "~/hooks/useExampleDiff";
import {
  cursorShape,
  inRange,
  inSelection,
  isVisualMode,
  MODE_NAME,
  type DiffLine,
  type Example,
  type Range,
  type Snapshot,
} from "~/lib/examples";
import { cn } from "~/lib/utils";

/** Explanation plus a recorded before/after of pressing a stock Vim key. */
export function ExampleView(props: { ex: Example; hideExplain?: boolean }) {
  const { diff, changed, textChanged } = useExampleDiff(() => props.ex);
  return (
    <div class="space-y-2" data-testid="example">
      <Show when={!props.hideExplain}>
        <p class="leading-relaxed text-muted-foreground">
          <Explain text={props.ex.explain} />
        </p>
      </Show>
      <Show when={props.ex.before && props.ex.after ? props.ex : undefined}>
        {(ex) => (
          <>
            <Steps ex={ex()} />
            <div class="flex flex-col gap-2 sm:flex-row sm:items-stretch">
              <Pane
                title="Before"
                snap={ex().before!}
                marked={changed().removed}
                tone="del"
                range={ex().range}
              />
              <div class="hidden items-center text-muted-foreground sm:flex">→</div>
              <Pane title="After" snap={ex().after!} marked={changed().added} tone="add" />
            </div>
            <Show when={ex().range}>
              <RangeNote ex={ex()} />
            </Show>
            <Show when={textChanged()}>
              <DiffBlock diff={diff()} />
            </Show>
            <Show when={ex().after!.reg}>
              {(reg) => (
                <p class="text-xs text-muted-foreground">
                  Register <Code>"</Code> now holds <Code>{JSON.stringify(reg())}</Code>
                </p>
              )}
            </Show>
          </>
        )}
      </Show>
    </div>
  );
}

/** "Example: after `viw` then press `d` with "x" in the register". */
function Steps(props: { ex: Example }) {
  return (
    <div class="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      <span>Example:</span>
      <Show when={props.ex.setup} fallback={<span>press</span>}>
        {(setup) => (
          <>
            <span>after</span>
            <Code>{setup()}</Code>
            <span>then press</span>
          </>
        )}
      </Show>
      <Code>{props.ex.shown ?? props.ex.keys}</Code>
      <Show when={props.ex.shown && props.ex.shown !== props.ex.keys && props.ex.keys!.length < 8}>
        <span>
          (it runs <Code>{props.ex.keys}</Code>)
        </span>
      </Show>
      <Show when={props.ex.reg}>
        {(reg) => (
          <span>
            with <Code>"{reg()}"</Code> in the register
          </span>
        )}
      </Show>
    </div>
  );
}

const TONE = { del: "bg-red-500/15", add: "bg-emerald-500/15" } as const;

/** Mini editor: line numbers, cursor, visual selection and highlighted changed lines. */
function Pane(props: {
  title: string;
  snap: Snapshot;
  marked: Set<number>;
  tone: keyof typeof TONE;
  range?: Range;
}) {
  return (
    <figure class="min-w-0 flex-1 overflow-hidden rounded-md border bg-background">
      <figcaption class="flex items-center justify-between border-b px-2 py-1 text-[10px] tracking-wide text-muted-foreground uppercase">
        <span>{props.title}</span>
        <ModeBadge mode={props.snap.mode} />
      </figcaption>
      <pre class="overflow-x-auto py-1 font-mono text-xs/5" data-testid="example-pane">
        <Index each={props.snap.lines}>
          {(line, i) => (
            <div class={cn("flex pr-2", props.marked.has(i) && TONE[props.tone])}>
              <span class="w-7 shrink-0 pr-2 text-right text-muted-foreground/60 select-none">
                {i + 1}
              </span>
              <BufferLine text={line()} line={i + 1} snap={props.snap} range={props.range} />
            </div>
          )}
        </Index>
      </pre>
    </figure>
  );
}

/** The text an operator acts on: amber, underlined so it reads even under the cursor. */
const RANGE_CLASS =
  "bg-[var(--cat-plugin-bg)] underline decoration-[var(--cat-plugin)] decoration-2 underline-offset-2";

/** Legend for the highlighted range under the panes. */
function RangeNote(props: { ex: Example }) {
  return (
    <p class="flex items-center gap-1.5 text-xs text-muted-foreground" data-testid="example-range">
      <span class={cn("inline-block h-3 w-5 rounded-sm", RANGE_CLASS)} />
      <Show
        when={props.ex.derived}
        fallback={
          <span>
            the text an operator acts on with this motion, e.g. <Code>d{props.ex.motion}</Code> or{" "}
            <Code>y{props.ex.motion}</Code>
          </span>
        }
      >
        <span>
          the text <Code>{props.ex.keys}</Code> acts on
        </span>
      </Show>
    </p>
  );
}

const CURSOR_CLASS = {
  block: "bg-foreground text-background",
  bar: "shadow-[inset_2px_0_0_var(--foreground)]",
  underline: "underline decoration-2",
} as const;

/** One buffer line, char by char, so the cursor and selection can be drawn on single cells. */
function BufferLine(props: { text: string; line: number; snap: Snapshot; range?: Range }) {
  const onCursorLine = () => props.snap.cursor[0] === props.line;
  // one extra cell so a cursor past the end (Insert mode after `A`) is visible
  const cells = () => [...props.text, ...(onCursorLine() ? [" "] : [])];
  const isCursor = (col: number) => onCursorLine() && props.snap.cursor[1] === col;
  return (
    <span class="whitespace-pre">
      <Index each={cells()}>
        {(ch, col) => (
          <span
            class={cn(
              props.range && inRange(props.range, props.line, col) && RANGE_CLASS,
              inSelection(props.snap, props.line, col) && "bg-(--cat-lsp-bg)",
              isCursor(col) && CURSOR_CLASS[cursorShape(props.snap.mode)],
            )}
          >
            {ch()}
          </span>
        )}
      </Index>
    </span>
  );
}

function ModeBadge(props: { mode: string }) {
  return (
    <span
      class={cn(
        "rounded-sm px-1 font-mono font-semibold",
        props.mode.startsWith("i")
          ? "bg-(--mode-insert-bg) text-(--mode-insert)"
          : isVisualMode(props.mode)
            ? "bg-(--cat-lsp-bg) text-(--cat-lsp)"
            : "bg-muted",
      )}
    >
      {MODE_NAME[props.mode] ?? props.mode}
    </span>
  );
}

const DIFF_CLASS: Record<DiffLine["op"], string> = {
  "-": "bg-red-500/15 text-red-800 dark:text-red-300",
  "+": "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  " ": "text-muted-foreground",
};

/** Unified, `git diff`-style view of the buffer change. */
function DiffBlock(props: { diff: DiffLine[] }) {
  return (
    <pre
      class="overflow-x-auto rounded-md border bg-background py-1 font-mono text-xs/5"
      data-testid="example-diff"
    >
      <For each={props.diff}>
        {(d) => (
          <div class={cn("px-2 whitespace-pre", DIFF_CLASS[d.op])}>
            {d.op} {d.text}
          </div>
        )}
      </For>
    </pre>
  );
}

function Code(props: { children: JSX.Element }) {
  return (
    <code class="rounded-sm bg-muted px-1 font-mono whitespace-pre text-foreground">
      {props.children}
    </code>
  );
}

/** Explanation text with `backtick` spans rendered as code. */
export function Explain(props: { text: string }) {
  return (
    <For each={props.text.split(/(`[^`]+`)/)}>
      {(part) =>
        part.length > 2 && part.startsWith("`") && part.endsWith("`") ? (
          <Code>{part.slice(1, -1)}</Code>
        ) : (
          part
        )
      }
    </For>
  );
}
