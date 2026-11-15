/**
 * localStorage persistence of view preferences. Best-effort: blocked storage just means no cache.
 * The app stores nothing else: no IndexedDB, no cookies.
 */
const PREFS = "nvim-keymap:prefs";
/** Theme choice, kept apart so the inline script in index.html can read it before the app loads. */
const THEME = "nvim-keymap:theme";

export interface Prefs {
  /** Category ids switched off in the legend. */
  hidden: string[];
  tab: string;
}

export const db = {
  loadPrefs: (): Prefs | undefined => {
    try {
      const raw = localStorage.getItem(PREFS);
      return raw ? (JSON.parse(raw) as Prefs) : undefined;
    } catch {
      return undefined;
    }
  },
  savePrefs: (p: Prefs) => {
    try {
      localStorage.setItem(PREFS, JSON.stringify(p));
    } catch (e) {
      console.warn("[nvim-keymap] storage unavailable", e);
    }
  },
  clear: () => {
    try {
      [PREFS, THEME].forEach((k) => localStorage.removeItem(k));
    } catch {
      /* ignore */
    }
  },
};
