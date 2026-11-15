import * as SwitchPrimitive from "@kobalte/core/switch";
import type { JSX } from "solid-js";

export function Switch(props: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: JSX.Element;
}) {
  return (
    <SwitchPrimitive.Root
      class="inline-flex items-center gap-2 text-sm text-muted-foreground"
      checked={props.checked}
      onChange={(v) => props.onChange(v)}
    >
      <SwitchPrimitive.Input class="peer" />
      <SwitchPrimitive.Control class="inline-flex h-5 w-9 items-center rounded-full bg-input transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring data-[checked]:bg-primary">
        <SwitchPrimitive.Thumb class="size-4 translate-x-0.5 rounded-full bg-background shadow transition-transform data-[checked]:translate-x-[18px]" />
      </SwitchPrimitive.Control>
      <SwitchPrimitive.Label>{props.children}</SwitchPrimitive.Label>
    </SwitchPrimitive.Root>
  );
}
