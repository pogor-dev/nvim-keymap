/** KeyboardEvent.code -> our physical key id (layout independent). */
const CODE_TO_KEY: Record<string, string> = {
  Backquote: "`",
  Minus: "-",
  Equal: "=",
  BracketLeft: "[",
  BracketRight: "]",
  Backslash: "\\",
  Semicolon: ";",
  Quote: "'",
  Comma: ",",
  Period: ".",
  Slash: "/",
  Space: "Space",
  Enter: "CR",
  NumpadEnter: "CR",
  Tab: "Tab",
  Escape: "Esc",
  Backspace: "BS",
  Delete: "Del",
  Insert: "Insert",
  Home: "Home",
  End: "End",
  PageUp: "PageUp",
  PageDown: "PageDown",
  ArrowUp: "Up",
  ArrowDown: "Down",
  ArrowLeft: "Left",
  ArrowRight: "Right",
};

export function codeToKey(code: string): string | undefined {
  if (/^Key[A-Z]$/.test(code)) return code.slice(3).toLowerCase();
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (/^F\d{1,2}$/.test(code)) return code;
  return CODE_TO_KEY[code];
}

/** Ctrl/Alt/Shift: shown as a layer while held. */
export const isModifierCode = (code: string) => /^(Shift|Control|Alt)(Left|Right)?$/.test(code);

/** Super/Meta is usually grabbed by the desktop, so its key-up never arrives; never track it live. */
export const isSuperCode = (code: string) => /^(Meta|OS)(Left|Right)?$/.test(code);

/** Is the user typing into a field (or a dialog) rather than walking the keyboard? */
export const isTypingTarget = (t: EventTarget | null) =>
  t instanceof HTMLElement &&
  (t.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) ||
    !!t.closest("[role=dialog]"));
