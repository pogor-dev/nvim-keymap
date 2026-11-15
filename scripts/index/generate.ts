// Regenerates src/lib/presets/vim-index.yaml from Neovim's `:help index` (runtime/doc/index.txt):
// every built-in key for Insert, Normal, Visual, Operator-pending and Command-line mode.
//   pnpm gen:index                                   (asks `nvim` on PATH for $VIMRUNTIME)
//   VIMRUNTIME=/path/to/share/nvim/runtime pnpm gen:index
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { stringify } from "yaml";

const here = dirname(fileURLToPath(import.meta.url));

function runtimeDir(): string {
  if (process.env.VIMRUNTIME) return process.env.VIMRUNTIME;
  const [cmd = "nvim", ...args] = (process.env.NVIM ?? "nvim").split(/\s+/);
  // `:echo` in headless mode prints to stderr.
  const out = execFileSync(cmd, [...args, "--clean", "--headless", "+echo $VIMRUNTIME", "+q"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return out.trim();
}

/** Section heading tag in index.txt -> the map modes its keys belong to. */
const SECTIONS: Record<string, string | null> = {
  "insert-index": "i",
  "normal-index": "n",
  objects: "xo",
  "CTRL-W": "n",
  "[": "n",
  g: "n",
  z: "n",
  "operator-pending-index": "o",
  "visual-index": "x",
  "ex-edit-index": "c",
  "terminal-mode-index": null,
  ":index": null,
};

interface Entry {
  mode: string;
  key: string;
  desc: string;
}

function parse(text: string): Entry[] {
  const out: Entry[] = [];
  let mode: string | null = null;
  let cur: Entry | null = null;
  const flush = () => {
    if (cur) out.push(cur);
    cur = null;
  };
  for (const line of text.split("\n")) {
    const heading = /^\d(?:\.\d)?\.? .*?\*([^*]+)\*(?:\s+\*([^*]+)\*)*\s*$/.exec(line);
    if (heading) {
      flush();
      const tags = [...line.matchAll(/\*([^*]+)\*/g)].map((m) => m[1]!);
      const tag = tags.find((t) => t in SECTIONS);
      if (tag !== undefined) mode = SECTIONS[tag]!;
      continue;
    }
    if (!mode) continue;
    const m = /^[|*]([^|*]+)[|*]\s+(.*)$/.exec(line);
    if (m) {
      flush();
      const [key = "", desc = ""] =
        m[2]!.split(/\t+/, 2).length > 1
          ? [m[2]!.split(/\t+/)[0]!, m[2]!.split(/\t+/).slice(1).join(" ")]
          : [m[2]!, ""];
      // `CTRL-\ e {expr} replace the command line…`: description glued on after the key.
      const glued = /^(.*?\})\s+([a-z].*)$/.exec(key.trim());
      cur = {
        mode,
        key: glued ? glued[1]! : key.trim(),
        desc: (glued ? glued[2]! : desc).replace(/^\d\s+/, "").trim(),
      };
    } else if (cur && /^\t\t\t/.test(line) && line.trim()) {
      cur.desc = `${cur.desc} ${line.trim().replace(/^\d\s+/, "")}`.trim();
    } else if (!line.trim() || /^\t\t\S/.test(line)) {
      flush();
    }
  }
  flush();
  // Consecutive tags can share one description (`c_CTRL-R_CTRL-R` / `c_CTRL-R_CTRL-O`).
  for (let i = out.length - 2; i >= 0; i--)
    if (!out[i]!.desc && out[i + 1]!.mode === out[i]!.mode) out[i]!.desc = out[i + 1]!.desc;
  return out;
}

/** index.txt key column (`CTRL-W g CTRL-]`, `["x]d{motion}`) -> Vim notation (`<C-W>g<C-]>`, `d`). */
function toLhs(raw: string): string | undefined {
  let k = raw
    .split(/\s{2,}/)[0]!
    .replace('["x]', "")
    .replace("{count}", "");
  if (/Mouse|ScrollWheel|<Help>|<Undo>/.test(k)) return undefined; // not keyboard keys
  if (/^['`]./.test(k)) return undefined; // specific marks ('<, `[): covered by ' and `
  if (/^N[%:]/.test(k)) k = k.slice(1);
  // Keep what comes before the first argument: `r{char}` -> `r`, `CTRL-K {char1} {char2}` -> `<C-K>`.
  const [before = "", ...after] = k.split(/\{[^}]+\}/);
  // `z{height}<CR>`, `/{pattern}<CR>`: keys after the argument, so not a plain prefix key.
  if (after.join("").trim()) return undefined;
  k = before.trim();
  if (!k) return undefined;
  let lhs = "";
  for (const t of k.split(" ")) {
    if (!t) continue;
    const ctrl = /^CTRL-(SHIFT-)?(.+)$/.exec(t);
    if (ctrl) {
      lhs += ctrl[2] === "<Tab>" ? "<C-Tab>" : `<C-${ctrl[1] ? "S-" : ""}${ctrl[2]}>`;
    } else lhs += t;
  }
  // A description glued on with single spaces (`CTRL-V {number} insert three…`) isn't a key.
  if (/[a-z]{5,}/.test(lhs.replace(/<[^>]+>/g, ""))) return undefined;
  return lhs.replace(/^<$/, "<lt>").replace(/^<</, "<lt><lt>").replace(/^<\{/, "<lt>");
}

/** `|:tjump| to the tag` -> "`:tjump` to the tag", first letter capitalized. */
const cleanDesc = (d: string) => {
  const s = d
    .replace(/\|([^|\s]+)\|/g, "`$1`")
    // index.txt shorthand: "Nmove" = the text moved over with a {motion}
    .replace(/\bNmove (text|lines)\b/g, "the $1 a motion covers")
    .replace(/\bNmove\b/g, "the motion")
    .replace(/\s+/g, " ")
    .trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const runtime = runtimeDir();
const entries = parse(readFileSync(join(runtime, "doc/index.txt"), "utf8"));
const seen = new Set<string>();
const maps: { mode: string; lhs: string; desc: string }[] = [];
for (const e of entries) {
  const lhs = toLhs(e.key);
  // Section pointers like `g  extended commands, see |g| below` are layers, not keys.
  if (!lhs || !e.desc || /see \|[^|]+\| (below|above)/.test(e.desc)) continue;
  const id = `${e.mode} ${lhs}`;
  if (seen.has(id)) continue;
  seen.add(id);
  maps.push({ mode: e.mode, lhs, desc: cleanDesc(e.desc) });
}

/** "NVIM v0.12.6" from the nvim next to this runtime, else whatever the runtime path says. */
function nvimVersion(): string {
  try {
    return execFileSync(join(runtime, "../../../bin/nvim"), ["--version"], { encoding: "utf8" })
      .split("\n")[0]!
      .trim();
  } catch {
    const v = /\/(\d+\.\d+\.\d+)\//.exec(runtime)?.[1];
    return v ? `NVIM v${v}` : "Neovim";
  }
}
const version = nvimVersion();
writeFileSync(
  join(here, "../../src/lib/presets/vim-index.yaml"),
  stringify(
    {
      source: `Every built-in key from \`:help index\` (${version}), generated by pnpm gen:index`,
      maps,
    },
    { lineWidth: 0 },
  ),
);
process.stderr.write(`${maps.length} keys from ${entries.length} index entries (${version})\n`);
