// Regenerates src/lib/examples.json by running every example in specs.ts in a clean Neovim.
//   pnpm gen:examples                      (uses `nvim` on PATH)
//   NVIM="flatpak run --command=nvim io.neovim.nvim" pnpm gen:examples
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { record } from "./record.ts";
import type { Spec } from "./spec.ts";
import { COUNTS } from "./count-specs.ts";
import specs from "./specs.ts";
import { VARIANTS } from "./visual-specs.ts";

const here = dirname(fileURLToPath(import.meta.url));

// Motions whose examples also get "operator + motion" variants (and the range they cover).
const MOTIONS = new Set(
  "h l j k w W b B e E ge gE 0 ^ $ _ g_ gg G f F t T ; , % } { ) ( [( ]) [{ ]} + - | / ? n N * #".split(
    " ",
  ),
);
// Operators to combine with every motion and text object: [lhs, typed keys, explanation].
const OPERATORS: [lhs: string, typed: string, verb: string][] = [
  ["d", "d", "Delete"],
  ["c", "c", "Change (delete, then Insert mode)"],
  ["y", "y", "Yank (copy)"],
  ["gU", "gU", "Uppercase"],
  ["gu", "gu", "Lowercase"],
  ["g~", "g~", "Toggle the case of"],
  ["g?", "g?", "ROT13"],
  [">", ">", "Indent the lines of"],
  ["<lt>", "<", "Dedent the lines of"],
  ["gc", "gc", "Comment out the lines of"],
];

/** The motion/text-object part of a spec: `w`, `f(`, `/two<CR>`, `iw`. */
const motionOf = (s: Spec): string | undefined =>
  s.plugin
    ? undefined
    : s.mode === "o"
      ? s.lhs
      : s.mode === "n" && MOTIONS.has(s.lhs)
        ? s.keys
        : undefined;

const firstSentence = (t: string) => t.split(/(?<=\.)\s/)[0];

const base = specs.map((s) => (s.text && motionOf(s) ? { ...s, range: motionOf(s) } : s));
const derived = base
  .filter((s) => s.range)
  .flatMap((s) =>
    OPERATORS.map(([lhs, typed, verb]): Spec => ({
      mode: "n",
      lhs: lhs + s.lhs,
      derived: true,
      explain: `${verb} the text that \`${s.range}\` covers. ${firstSentence(s.explain)}`,
      text: s.text,
      setup: s.setup,
      reg: s.reg,
      keys: typed + s.range,
      range: s.range,
    })),
  );
const all = [...base, ...derived];
// `y3w`, `d2j`: an operator with a counted motion, for every motion that has a count example.
const lowerFirst = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const opCounts = COUNTS.filter((c) => !c.plugin && c.mode === "n" && MOTIONS.has(c.lhs)).flatMap(
  (c) =>
    OPERATORS.map(([lhs, typed, verb]): Spec => ({
      mode: "n",
      lhs: lhs + c.lhs,
      derived: true,
      explain: `${verb} the text the motion covers: ${lowerFirst(c.explain)}`,
      text: c.text,
      setup: c.setup,
      reg: c.reg,
      keys: typed + c.keys,
      range: c.keys,
    })),
);
// Counted motions also show the text an operator would act on (`3w` -> what `d3w` deletes).
const countMotions = COUNTS.map((c) =>
  !c.plugin && c.mode === "n" && MOTIONS.has(c.lhs) ? { ...c, range: c.keys } : c,
);
const counts = [...countMotions, ...opCounts];
const variants = VARIANTS.map((v) => ({ ...v, keys: v.keys ?? v.lhs }));
const runnable = [...all.filter((s) => s.text), ...counts, ...variants];
// The neovim client takes over console.* (stdout is its RPC channel), so print to stderr directly.
const log = (msg: string) => process.stderr.write(`${msg}\n`);
const { results, version } = await record(runnable, process.env.NVIM ?? "nvim");

const out: Record<string, Record<string, unknown>> = {};
let failed = 0;
for (const s of all) {
  const entry: Record<string, unknown> = { explain: s.explain };
  if (s.text) {
    const r = results[runnable.indexOf(s)];
    if (!r || "error" in r) {
      log(`✗ ${s.mode} ${s.lhs}: ${r && "error" in r ? r.error : "no result"}`);
      failed++;
    } else {
      if (!s.derived && JSON.stringify(r.before) === JSON.stringify(r.after))
        log(`! ${s.mode} ${s.lhs}: nothing changed`);
      Object.assign(entry, {
        keys: s.keys,
        shown: s.shown,
        setup: s.setup,
        reg: s.reg,
        motion: s.range,
        ...r,
      });
    }
  }
  if (s.derived) entry.derived = true;
  if (s.plugin) entry.plugin = s.plugin;
  out[`${s.plugin ? `${s.plugin}:` : ""}${s.mode} ${s.lhs}`] ??= entry; // a real spec (dd, gcc…) wins over a derived one
}
// What a count does to a key, with an example recorded with a small count.
for (const s of counts) {
  const r = results[runnable.indexOf(s)];
  const entry = out[`${s.plugin ? `${s.plugin}:` : ""}${s.mode} ${s.lhs}`];
  if (!entry) {
    log(`✗ count ${s.mode} ${s.lhs}: no example entry for this key`);
    failed++;
  } else if (!r || "error" in r) {
    log(`✗ count ${s.mode} ${s.lhs}: ${r && "error" in r ? r.error : "no result"}`);
    failed++;
  } else {
    if (JSON.stringify(r.before) === JSON.stringify(r.after))
      log(`! count ${s.mode} ${s.lhs}: nothing changed`);
    entry.count = {
      explain: s.explain,
      keys: s.keys,
      setup: s.setup,
      reg: s.reg,
      derived: s.derived,
      motion: s.range,
      ...r,
    };
  }
}
// Extra examples for a key ("In Block mode…"), shown under its main one.
for (const s of variants) {
  const r = results[runnable.indexOf(s)];
  const entry = out[`${s.mode} ${s.lhs}`];
  if (!entry || !r || "error" in r) {
    log(`✗ variant ${s.mode} ${s.lhs}: ${r && "error" in r ? r.error : "no entry or result"}`);
    failed++;
    continue;
  }
  const more = (entry.more ??= []) as unknown[];
  more.push({ explain: s.explain, keys: s.keys, setup: s.setup, reg: s.reg, ...r });
}
writeFileSync(
  join(here, "../../src/lib/examples.json"),
  JSON.stringify(
    { $schema: "./examples.schema.json", generatedWith: version, examples: out },
    null,
    1,
  ) + "\n",
);
log(`${Object.keys(out).length} keys, ${runnable.length - failed} examples (${version})`);
if (failed) process.exit(1);
