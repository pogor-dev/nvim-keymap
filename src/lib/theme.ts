import { createSignal } from "solid-js";

/** Light/dark follows the OS unless the user picked one. an inline script in index.html applies it before paint. */
export type ThemePref = "system" | "light" | "dark";

export const THEME_KEY = "nvim-keymap:theme";
const ORDER: ThemePref[] = ["system", "light", "dark"];
const media = () => matchMedia("(prefers-color-scheme: dark)");

function load(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return ORDER.includes(v as ThemePref) ? (v as ThemePref) : "system";
  } catch {
    return "system";
  }
}

/** The current choice outside Solid's tracking, for the OS listener. */
let current = load();
const [theme, setThemeRaw] = createSignal<ThemePref>(current);

function apply(pref: ThemePref) {
  const dark = pref === "dark" || (pref === "system" && media().matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

media().addEventListener("change", () => apply(current));
apply(current);

export { theme };

export function setTheme(t: ThemePref) {
  current = t;
  setThemeRaw(t);
  try {
    if (t === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, t);
  } catch {
    /* best-effort */
  }
  apply(t);
}

/** System → Light → Dark → System. */
export const cycleTheme = () => setTheme(ORDER[(ORDER.indexOf(theme()) + 1) % ORDER.length]!);
