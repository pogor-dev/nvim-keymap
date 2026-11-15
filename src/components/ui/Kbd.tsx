import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "~/lib/utils";

export function Kbd(props: ComponentProps<"kbd">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <kbd
      class={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded border border-b-2 bg-key px-1 font-mono text-[11px] whitespace-nowrap text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}
