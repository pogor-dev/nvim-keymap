import type { JSX } from "solid-js";

/**
 * Card with a titled header and a body that scrolls inside a fixed height, so content changing
 * on hover never resizes the page (which would move the keys under the mouse and flicker).
 */
export function Panel(props: { title: string; aside?: JSX.Element; children: JSX.Element }) {
  return (
    <section class="flex h-104 min-w-0 flex-col rounded-xl border bg-card md:h-128">
      <header class="flex shrink-0 items-center justify-between border-b px-4 py-2.5">
        <h2 class="text-sm font-semibold">{props.title}</h2>
        {props.aside}
      </header>
      {/* Focusable so keyboard users can scroll it too (WCAG 2.1.1). */}
      <div
        tabIndex={0}
        aria-label={props.title}
        role="region"
        class="min-h-0 flex-1 scrollbar-gutter-stable overflow-y-auto focus-visible:-outline-offset-2"
      >
        {props.children}
      </div>
    </section>
  );
}
