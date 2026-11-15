import { codeToKey, isModifierCode, isSuperCode, isTypingTarget } from "~/lib/keycodes";
import { app } from "~/store";
import { PRIVACY } from "./useHash";
import { useEventListener } from "./useEventListener";

const NO_MODS = { ctrl: false, alt: false, shift: false, meta: false };

/** Typing on the physical keyboard walks the on-screen layers; held Ctrl/Alt/Shift show theirs. */
export function useRealKeyboard() {
  const { state, actions } = app;

  // Super stays a click-only toggle, so keep whatever the user clicked.
  const syncMods = (e: KeyboardEvent) =>
    actions.setMods({ ctrl: e.ctrlKey, alt: e.altKey, shift: e.shiftKey, meta: state.mods.meta });

  useEventListener(window, "keydown", (e) => {
    if (isTypingTarget(e.target) || e.defaultPrevented || location.hash === PRIVACY) return;
    if (isModifierCode(e.code)) return syncMods(e);
    if (isSuperCode(e.code) || e.metaKey) return; // OS shortcuts, not Vim keys
    const key = codeToKey(e.code);
    if (!key) return;
    e.preventDefault();
    const plain = !e.ctrlKey && !e.altKey && !e.shiftKey;
    // A count typed after an operator (`y2`) is undone before leaving the operator's layer.
    const opCount = !!state.count() && state.countAfterOp();
    if (plain && key === "Esc" && opCount) return actions.clearCount();
    if (plain && key === "BS" && opCount && !state.countUsed()) return actions.eraseCountDigit();
    if (plain && (key === "Esc" || key === "BS") && state.prefix().length) return actions.back();
    if (plain && key === "Esc" && state.count()) return actions.clearCount();
    if (plain && key === "BS" && state.count() && !state.countUsed())
      return actions.eraseCountDigit();
    actions.press({ key, ctrl: e.ctrlKey, alt: e.altKey, shift: e.shiftKey, meta: false });
  });

  useEventListener(window, "keyup", (e) => {
    if (isModifierCode(e.code)) syncMods(e);
  });

  // Switching windows (e.g. Super+Tab) can swallow key-ups; don't leave a modifier stuck on.
  useEventListener(window, "blur", () => {
    if (Object.values(state.mods).some(Boolean)) actions.setMods(NO_MODS);
  });
}
