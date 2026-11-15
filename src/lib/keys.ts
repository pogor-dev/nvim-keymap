import type { KeyToken } from "./types";

/** Shifted symbol -> the physical (unshifted) key on a US layout. */
const SHIFTED: Record<string, string> = {
  "~": "`",
  "!": "1",
  "@": "2",
  "#": "3",
  $: "4",
  "%": "5",
  "^": "6",
  "&": "7",
  "*": "8",
  "(": "9",
  ")": "0",
  _: "-",
  "+": "=",
  "{": "[",
  "}": "]",
  "|": "\\",
  ":": ";",
  '"': "'",
  "<": ",",
  ">": ".",
  "?": "/",
};

export const UNSHIFTED_TO_SHIFTED: Record<string, string> = Object.fromEntries(
  Object.entries(SHIFTED).map(([s, u]) => [u, s]),
);

/** Named keys inside `<...>` (lower-cased) -> physical key id. */
const NAMED: Record<string, string> = {
  cr: "CR",
  enter: "CR",
  return: "CR",
  esc: "Esc",
  space: "Space",
  tab: "Tab",
  bs: "BS",
  backspace: "BS",
  del: "Del",
  delete: "Del",
  insert: "Insert",
  ins: "Insert",
  up: "Up",
  down: "Down",
  left: "Left",
  right: "Right",
  home: "Home",
  end: "End",
  pageup: "PageUp",
  pagedown: "PageDown",
  bslash: "\\",
  bar: "|",
  lt: "<",
};
for (let i = 1; i <= 12; i++) NAMED[`f${i}`] = `F${i}`;

const token = (key: string, mods: Partial<KeyToken> = {}): KeyToken => ({
  key,
  ctrl: false,
  alt: false,
  shift: false,
  meta: false,
  ...mods,
});

/** Turn a single typed character into a token (handles shifted symbols / capitals). */
export function charToken(ch: string): KeyToken {
  if (ch === " ") return token("Space");
  if (/^[A-Z]$/.test(ch)) return token(ch.toLowerCase(), { shift: true });
  const base = SHIFTED[ch];
  if (base) return token(base, { shift: true });
  return token(ch);
}

function parseAngle(inner: string, leader: KeyToken[], localLeader: KeyToken[]): KeyToken[] | null {
  const lower = inner.toLowerCase();
  if (lower === "leader") return leader;
  if (lower === "localleader") return localLeader;
  if (lower === "nop" || lower === "plug" || lower === "snr" || lower === "sid") return null;

  const mods = { ctrl: false, alt: false, shift: false, meta: false };
  let rest = inner;
  // Modifier prefixes: C- M- A- S- D- (any order, any case). Keep at least one char for the key.
  while (rest.length > 2 && rest[1] === "-") {
    const m = rest[0]!.toLowerCase();
    if (m === "c") mods.ctrl = true;
    else if (m === "m" || m === "a") mods.alt = true;
    else if (m === "s") mods.shift = true;
    else if (m === "d" || m === "t") mods.meta = true;
    else break;
    rest = rest.slice(2);
  }
  const named = NAMED[rest.toLowerCase()];
  let base: KeyToken;
  // <NL> is the linefeed, typed as CTRL-J (Enter is <CR>, CTRL-M).
  if (rest.toLowerCase() === "nl") base = token("j", { ctrl: true });
  else if (named) base = named.length === 1 ? charToken(named) : token(named);
  else if (rest.length === 1) base = charToken(rest);
  else return [token(inner)]; // unknown name (mouse events, etc.) — kept as-is, not on the keyboard

  // Vim treats <C-x> and <C-X> the same; only an explicit S- means shift there.
  if (mods.ctrl && /^[A-Z]$/.test(rest)) base.shift = false;
  return [
    {
      ...base,
      ctrl: base.ctrl || mods.ctrl,
      alt: mods.alt,
      meta: mods.meta,
      shift: base.shift || mods.shift,
    },
  ];
}

/** Parse Vim key notation (`<Leader>bd`, `<C-S-Tab>`, `gD`, ` ac`) into tokens. Returns null for `<Plug>` maps. */
export function parseKeys(
  lhs: string,
  leader: KeyToken[],
  localLeader: KeyToken[],
): KeyToken[] | null {
  const out: KeyToken[] = [];
  let i = 0;
  while (i < lhs.length) {
    const ch = lhs[i]!;
    if (ch === "<") {
      const close = lhs.indexOf(">", i + 2);
      if (close > i) {
        const inner = lhs.slice(i + 1, close);
        if (/^[\w-]+$/.test(inner) || /^[a-zA-Z]-.$/.test(inner)) {
          const parsed = parseAngle(inner, leader, localLeader);
          if (!parsed) return null;
          out.push(...parsed.map((t) => ({ ...t })));
          i = close + 1;
          continue;
        }
      }
    }
    out.push(charToken(ch));
    i++;
  }
  return out;
}

export function leaderTokens(leader: string): KeyToken[] {
  return parseKeys(leader, [], []) ?? [token("\\")];
}

export function tokenId(t: KeyToken): string {
  return `${t.ctrl ? "C-" : ""}${t.alt ? "A-" : ""}${t.meta ? "D-" : ""}${t.shift ? "S-" : ""}${t.key}`;
}

export function seqId(tokens: KeyToken[]): string {
  return tokens.map(tokenId).join(" ");
}

/** Human readable label for a single token, Vim style: `<C-s>`, `D`, `!`, `<Space>`. */
export function tokenLabel(t: KeyToken): string {
  let key = t.key;
  let shift = t.shift;
  if (shift && key.length === 1) {
    const shifted = /^[a-z]$/.test(key) ? key.toUpperCase() : UNSHIFTED_TO_SHIFTED[key];
    if (shifted) {
      key = shifted;
      shift = false;
    }
  }
  const mods = `${t.ctrl ? "C-" : ""}${t.alt ? "M-" : ""}${t.meta ? "D-" : ""}${shift ? "S-" : ""}`;
  if (!mods && key.length === 1) return key;
  return `<${mods}${key}>`;
}

export function sameMods(a: KeyToken, b: Pick<KeyToken, "ctrl" | "alt" | "shift" | "meta">) {
  return a.ctrl === b.ctrl && a.alt === b.alt && a.shift === b.shift && a.meta === b.meta;
}
