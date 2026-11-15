/**
 * Joins conditional class names (clsx). No tailwind-merge: setting it up cost a noticeable slice
 * of startup on a phone, so components never pass a class that fights their own (a `tone` prop
 * instead of a second background), and ESLint's no-conflicting-classes guards each string.
 */
export { clsx as cn } from "clsx";

/** Strip Nerd Font private-use glyphs (AstroNvim puts icons in group names). */
export function stripIcons(s: string | undefined): string | undefined {
  return s?.replace(/[-]|[\u{F0000}-\u{FFFFD}]/gu, "").trim();
}

/** Short label for a key cap or list row: drops the operator prefix of `Yank: next word`. */
export function shortDesc(m: { desc?: string; derived?: boolean } | undefined): string | undefined {
  const d = stripIcons(m?.desc);
  if (!d || !m?.derived) return d;
  const rest = d.slice(d.indexOf(": ") + 2);
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}
