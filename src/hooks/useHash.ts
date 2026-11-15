import { createSignal } from "solid-js";
import { useEventListener } from "./useEventListener";

export const PRIVACY = "#/privacy";

/** Tiny hash router: the app has just two pages. */
export function useHash() {
  const [hash, setHash] = createSignal(location.hash);
  useEventListener(window, "hashchange", () => {
    setHash(location.hash);
    window.scrollTo(0, 0);
  });
  return hash;
}
