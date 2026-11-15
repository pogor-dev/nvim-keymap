import { batch, createMemo, createRoot, createSignal } from "solid-js";
import { createStore } from "solid-js/store";
import { categorize, type Category } from "./lib/category";
import { db } from "./lib/db";
import { leaderTokens, seqId, tokenId } from "./lib/keys";
import {
  buildIndex,
  collectMaps,
  DEFAULT_LEADER,
  mapsForTab,
  TABS,
  type LayerEntry,
  type ModeTab,
} from "./lib/model";
import { createSearch } from "./lib/search";
import type { KeyToken, Keymap, Mode } from "./lib/types";

/** The modes the tabs show; search is limited to them so every result has a place to jump to. */
const SHOWN_MODES: Mode[] = [...new Set(TABS.flatMap((t) => t.modes))];

export type Mods = Pick<KeyToken, "ctrl" | "alt" | "shift" | "meta">;

function createAppStore() {
  const prefs = db.loadPrefs();
  const [hidden, setHiddenRaw] = createSignal<Category[]>(
    Array.isArray(prefs?.hidden) ? (prefs.hidden as Category[]) : [],
  );
  const [tabId, setTabIdRaw] = createSignal(
    TABS.some((t) => t.id === prefs?.tab) ? prefs!.tab : "n",
  );
  const [prefix, setPrefix] = createSignal<KeyToken[]>([]);
  const [mods, setMods] = createStore<Mods>({ ctrl: false, alt: false, shift: false, meta: false });
  const [selectedId, setSelectedId] = createSignal<string | null>(null);
  const [hoverId, setHoverId] = createSignal<string | null>(null);
  /** A count typed before a command (`10` in `10k`), and whether a command has used it up. */
  const [count, setCount] = createSignal("");
  const [countUsed, setCountUsed] = createSignal(false);
  /** The count was typed after an operator (`y2w`) rather than before it (`2yw`). */
  const [countAfterOp, setCountAfterOp] = createSignal(false);

  const leaderRaw = () => DEFAULT_LEADER;
  const leader = createMemo(() => leaderTokens(leaderRaw()));
  const all = createMemo(() => collectMaps());
  const tab = () => TABS.find((t) => t.id === tabId()) ?? TABS[0]!;
  /** Drop mappings whose category is switched off in the legend (group labels always stay). */
  const visible = (maps: Keymap[]) => {
    const h = hidden();
    return h.length ? maps.filter((m) => m.group || !h.includes(categorize(m))) : maps;
  };
  /** mapsForTab per tab, worked out once per keymap set and shared by the keyboard and counts. */
  // (The memos below return functions over a snapshot on purpose: each re-runs, and hands out a
  // fresh function, whenever what it read changes.)
  const perTab = createMemo(() => {
    const staticMaps = all();
    const cache = new Map<string, Keymap[]>();
    return (t: ModeTab) => {
      let v = cache.get(t.id);
      if (!v) cache.set(t.id, (v = mapsForTab(staticMaps, t)));
      return v;
    };
  });
  const tabMaps = createMemo(() => visible(perTab()(tab())));
  const index = createMemo(() => buildIndex(tabMaps()));
  const layer = createMemo(() => index().get(seqId(prefix())) ?? new Map<string, LayerEntry>());
  const tabCounts = createMemo(() =>
    Object.fromEntries(
      TABS.map((t) => [t.id, visible(perTab()(t)).filter((m) => !m.group && !m.derived).length]),
    ),
  );
  /**
   * Search over one entry per (mode, key sequence). The index is built on the first query rather
   * than at startup; it's rebuilt only when the legend filter changes.
   */
  const search = createMemo(() => {
    const staticMaps = all();
    const staticHidden = hidden();
    const staticLeader = leader();
    let run: ReturnType<typeof createSearch> | undefined;
    return (query: string, limit?: number) =>
      (run ??= createSearch(
        SHOWN_MODES.flatMap((m) => mapsForTab(staticMaps, { id: m, label: m, modes: [m] })).filter(
          (m) => !m.derived && (m.group || !staticHidden.includes(categorize(m))),
        ),
        staticLeader,
      ))(query, limit);
  });
  const selected = createMemo(() => {
    const id = selectedId();
    // operator + motion pairs aren't searchable, but `y2w` typed on the keyboard selects one
    return id ? (all().find((m) => m.id === id) ?? null) : null;
  });

  const persistPrefs = () => db.savePrefs({ hidden: hidden(), tab: tabId() });

  const setTabId = (id: string) => {
    batch(() => {
      setTabIdRaw(id);
      setPrefix([]);
      setHoverId(null);
      setCount("");
    });
    persistPrefs();
  };
  /** Digits start a count in the modes that take one, at the top layer (`10k`, `3dd`). */
  const isCountDigit = (t: KeyToken) =>
    !t.ctrl &&
    !t.alt &&
    !t.shift &&
    !t.meta &&
    /^[0-9]$/.test(t.key) &&
    (t.key !== "0" || (count() !== "" && !countUsed())) &&
    ((prefix().length === 0 && ["n", "x"].includes(tabId())) || inOperatorLayer());
  /** After `y`, `d`, `gU`…: the layer lists operator + motion pairs, and a count may come next. */
  const inOperatorLayer = () =>
    tabId() === "n" &&
    prefix().length > 0 &&
    [...layer().values()].some((e) => e.exact[0]?.derived && !e.exact[0].group);
  const toggleCategory = (c: Category) => {
    setHiddenRaw((h) => (h.includes(c) ? h.filter((x) => x !== c) : [...h, c]));
    persistPrefs();
  };

  const actions = {
    clearAll: () => {
      db.clear();
      batch(() => {
        setPrefix([]);
        setSelectedId(null);
      });
    },
    /** Press a key on the current layer: select its mapping and/or descend into its prefix. */
    press: (t: KeyToken) => {
      if (isCountDigit(t)) {
        batch(() => {
          const afterOp = prefix().length > 0;
          // a count after the operator replaces one typed before it (we show one count)
          const fresh = countUsed() || afterOp !== countAfterOp();
          setCount((c) => (fresh ? "" : c) + t.key);
          setCountUsed(false);
          setCountAfterOp(afterOp);
        });
        return;
      }
      const e = layer().get(tokenId(t));
      if (!e) return;
      batch(() => {
        if (e.exact[0]) setSelectedId(e.exact[0].id);
        if (count() && !e.children) setCountUsed(true);
        if (e.children > 0) {
          setPrefix([...prefix(), e.token]);
          setMods({ ctrl: false, alt: false, shift: false, meta: false });
          setHoverId(null);
        }
      });
    },
    /** Press a key together with its modifiers (e.g. from the layer list). */
    pressToken: (t: KeyToken) => {
      setMods({ ctrl: t.ctrl, alt: t.alt, shift: t.shift, meta: t.meta });
      actions.press(t);
    },
    back: () => actions.goTo(prefix().length - 1),
    /**
     * A key typed on the real keyboard or tapped on screen: Esc and Backspace step back out of a
     * layer (or undo a count) as in Neovim; anything else is a normal press.
     */
    type: (t: KeyToken) => {
      const plain = !t.ctrl && !t.alt && !t.shift;
      const esc = plain && t.key === "Esc";
      const bs = plain && t.key === "BS";
      // A count typed after an operator (`y2`) is undone before leaving the operator's layer.
      const opCount = !!count() && countAfterOp();
      if (esc && opCount) return actions.clearCount();
      if (bs && opCount && !countUsed()) return actions.eraseCountDigit();
      if ((esc || bs) && prefix().length) return actions.back();
      if (esc && count()) return actions.clearCount();
      if (bs && count() && !countUsed()) return actions.eraseCountDigit();
      actions.press(t);
    },
    clearCount: () =>
      batch(() => {
        setCount("");
        setCountUsed(false);
        setCountAfterOp(false);
      }),
    /** Backspace while typing a count removes its last digit. */
    eraseCountDigit: () => setCount((c) => c.slice(0, -1)),
    goTo: (depth: number) =>
      batch(() => {
        const next = prefix().slice(0, Math.max(0, depth));
        setPrefix(next);
        // leaving the operator's layer drops a count typed after the operator
        if (countAfterOp() && next.length === 0) actions.clearCount();
      }),
    toggleMod: (m: keyof Mods) => setMods(m, (v) => !v),
    setMods: (m: Mods) => setMods(m),
    /** Navigate the keyboard to show a mapping. */
    jumpTo: (m: Keymap) => {
      const target = tab().modes.includes(m.mode)
        ? tab()
        : TABS.find((t) => t.modes.includes(m.mode));
      const last = m.keys[m.keys.length - 1]!;
      batch(() => {
        if (target && target.id !== tabId()) setTabId(target.id);
        setPrefix(m.keys.slice(0, -1));
        setMods({ ctrl: last.ctrl, alt: last.alt, shift: last.shift, meta: last.meta });
        setSelectedId(m.id);
        setHoverId(tokenId(last));
      });
    },
    select: (id: string | null) => setSelectedId(id),
    hover: (id: string | null) => setHoverId(id),
    setTabId,
    toggleCategory,
  };

  return {
    state: {
      hidden,
      tabId,
      tab,
      prefix,
      count,
      countUsed,
      countAfterOp,
      mods,
      leader,
      leaderRaw,
      all,
      tabMaps,
      layer,
      /** The layer one key deeper: what follows `prefix + token`. */
      childLayer: (t: KeyToken) => index().get(seqId([...prefix(), t])),
      tabCounts,
      search,
      selected,
      hoverId,
    },
    actions,
  };
}

export const app = createRoot(createAppStore);

// Handy for poking at state from devtools during development.
if (import.meta.env.DEV) (window as unknown as { __nvimKeymap: typeof app }).__nvimKeymap = app;
