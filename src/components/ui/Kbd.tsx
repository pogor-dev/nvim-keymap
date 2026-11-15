import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "~/lib/utils";

/** Backgrounds other than the plain key one. */
const TONE = {
  /** The leader key, in the purple of keys that open a layer. */
  leader: "bg-group/20",
  /** A count being typed (`10k`). */
  count: "bg-primary/15",
};

export function Kbd(props: ComponentProps<"kbd"> & { tone?: keyof typeof TONE }) {
  const [local, rest] = splitProps(props, ["class", "tone"]);
  return (
    <kbd
      class={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-b-2 px-1 font-mono text-[11px] whitespace-nowrap text-foreground",
        local.tone ? TONE[local.tone] : "bg-key",
        local.class,
      )}
      {...rest}
    />
  );
}
