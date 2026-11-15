/** localStorage persistence of view preferences. Best-effort: blocked storage just means no cache. */
const PREFS = "nvim-keymap:prefs";
/** Keys written by older versions (keymap export, folder scan cache). */
const LEGACY = ["nvim-keymap:export"];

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
      [PREFS, ...LEGACY].forEach((k) => localStorage.removeItem(k));
      // Older versions kept their cache in IndexedDB; drop that database too.
      indexedDB.deleteDatabase("keyval-store");
    } catch {
      /* ignore */
    }
  },
};
