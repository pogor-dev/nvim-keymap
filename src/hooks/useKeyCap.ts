import { categorize, catFill } from "~/lib/category";
import { tokenId, tokenLabel } from "~/lib/keys";
import type { KeyToken } from "~/lib/types";
import { shortDesc, stripIcons } from "~/lib/utils";
import { app } from "~/store";

/** Everything one key on the on-screen keyboard shows, for the current layer and modifiers. */
export function useKeyCap(key: () => string) {
  const { state, actions } = app;
  const token = (): KeyToken => ({ key: key(), ...state.mods });
  const id = () => tokenId(token());
  const entry = () => state.layer().get(id());
  const exact = () => entry()?.exact[0];
  const children = () => entry()?.children ?? 0;
  const category = () => {
    const m = exact();
    return m ? categorize(m) : undefined;
  };
  /** "jj, jk: Escape insert mode" for a small unnamed prefix, so it reads as more than "prefix". */
  const followUps = () => {
    const next = state.childLayer(token());
    if (!next || next.size > 3) return "";
    const items = [...next.values()].map((e) => ({
      keys: `${tokenLabel(token())}${tokenLabel(e.token)}`,
      desc: shortDesc(e.exact[0]),
    }));
    const descs = new Set(items.map((i) => i.desc));
    const keys = items.map((i) => i.keys).join(", ");
    return descs.size === 1 && items[0]!.desc ? `${keys}: ${items[0]!.desc}` : keys;
  };
  const isLeader = () =>
    children() > 0 &&
    state.prefix().length === 0 &&
    state.leader().length === 1 &&
    tokenId(state.leader()[0]!) === id();

  return {
    mapped: () => !!entry(),
    children,
    category,
    isLeader,
    hovered: () => state.hoverId() === id(),
    selected: () => !!state.selected() && entry()?.exact.some((m) => m.id === state.selected()!.id),
    desc: () =>
      stripIcons(entry()?.group) ||
      shortDesc(exact()) ||
      exact()?.rhs ||
      (children() ? (isLeader() ? `${children()} mappings` : followUps() || "prefix") : ""),
    /** Category fill; keys that also open a layer get a purple corner. */
    background: () => {
      const c = category();
      if (c && children() > 0)
        return `linear-gradient(to bottom right, ${catFill(c)} 62%, var(--key-group) 62%)`;
      if (c) return catFill(c);
      if (children() > 0) return "var(--key-group)";
      return undefined;
    },
    press: () => actions.press(token()),
    hover: () => actions.hover(id()),
  };
}
