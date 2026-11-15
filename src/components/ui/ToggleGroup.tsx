import { splitProps, type ComponentProps, type JSX } from "solid-js";
import { RadioGroupContext, useRadio, useRadioGroup } from "~/hooks/useRadioGroup";
import { cn } from "~/lib/utils";

/**
 * Single-choice segmented control (a WAI-ARIA radio group): one tab stop, arrow keys move the
 * choice. Plain Solid instead of a headless library keeps it out of the startup path.
 */
export function ToggleGroup(props: {
  value: string;
  onChange: (v: string) => void;
  "aria-label"?: string;
  class?: string;
  children: JSX.Element;
}) {
  const { group, onKeyDown } = useRadioGroup(props);
  return (
    <RadioGroupContext.Provider value={group}>
      <div
        role="radiogroup"
        aria-label={props["aria-label"]}
        onKeyDown={onKeyDown}
        class={cn("inline-flex flex-wrap items-center gap-1 rounded-lg bg-muted p-1", props.class)}
      >
        {props.children}
      </div>
    </RadioGroupContext.Provider>
  );
}

export function ToggleGroupItem(props: ComponentProps<"button"> & { value: string }) {
  const [local, rest] = splitProps(props, ["class", "value"]);
  const radio = useRadio(() => local.value);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={radio.checked()}
      tabIndex={radio.tabIndex()}
      data-pressed={radio.checked() ? "" : undefined}
      onClick={radio.select}
      class={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-pressed:bg-background data-pressed:text-foreground data-pressed:shadow-sm",
        local.class,
      )}
      {...rest}
    />
  );
}
