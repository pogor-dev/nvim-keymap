import * as ToggleGroupPrimitive from "@kobalte/core/toggle-group";
import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "~/lib/utils";

export function ToggleGroup(props: ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <ToggleGroupPrimitive.Root
      class={cn("inline-flex flex-wrap items-center gap-1 rounded-lg bg-muted p-1", local.class)}
      {...rest}
    />
  );
}

export function ToggleGroupItem(props: ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <ToggleGroupPrimitive.Item
      class={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[pressed]:bg-background data-[pressed]:text-foreground data-[pressed]:shadow-sm",
        local.class,
      )}
      {...rest}
    />
  );
}
