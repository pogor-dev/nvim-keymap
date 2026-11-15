import { createContext, useContext } from "solid-js";

/**
 * WAI-ARIA radio group behaviour: the group owns the value and the arrow-key roving focus; each
 * radio reads whether it is checked and is the only tab stop when it is.
 */
type RadioGroup = { value: () => string; select: (v: string) => void };

export const RadioGroupContext = createContext<RadioGroup>();

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Group side: the context value to provide and the keydown handler for the container. */
export function useRadioGroup(props: { value: string; onChange: (v: string) => void }) {
  const group: RadioGroup = { value: () => props.value, select: (v) => props.onChange(v) };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = STEP[e.key];
    if (!step) return;
    const items = [
      ...(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>("[role=radio]"),
    ];
    const next =
      items[(items.indexOf(e.target as HTMLElement) + step + items.length) % items.length];
    if (!next) return;
    e.preventDefault();
    e.stopPropagation(); // don't also walk the keyboard layers
    next.focus();
    next.click();
  };
  return { group, onKeyDown };
}

/** Item side: whether this radio is checked, its roving tab stop, and how to select it. */
export function useRadio(value: () => string) {
  const group = useContext(RadioGroupContext);
  if (!group) throw new Error("useRadio must be used inside a radio group");
  const checked = () => group.value() === value();
  return { checked, tabIndex: () => (checked() ? 0 : -1), select: () => group.select(value()) };
}
