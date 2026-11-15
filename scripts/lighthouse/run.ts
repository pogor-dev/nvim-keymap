// Runs Lighthouse CI (lighthouserc.cjs) for every device × theme and prints a score table.
// Exits non-zero if any combination misses 100 in any category. Needs a fresh `pnpm build`.
//   pnpm lighthouse                     all six
//   pnpm lighthouse mobile-dark         just the ones named
import { spawnSync } from "node:child_process";
import { appendFileSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { drawBadge } from "./badge.ts";

const COMBOS = ["mobile", "tablet", "desktop"].flatMap((d) =>
  ["light", "dark"].map((t) => ({ device: d, theme: t, name: `${d}-${t}` })),
);
const wanted = process.argv.slice(2);
const combos = wanted.length ? COMBOS.filter((c) => wanted.includes(c.name)) : COMBOS;

interface Lhr {
  categories: Record<string, { title: string; score: number | null }>;
  audits: Record<string, { title: string; score: number | null; displayValue?: string }>;
}

const CATS = ["performance", "accessibility", "best-practices", "seo"];
const METRICS = [
  "first-contentful-paint",
  "largest-contentful-paint",
  "total-blocking-time",
  "cumulative-layout-shift",
  "speed-index",
];
/** Markdown for the GitHub job summary: each run's scores, and the metrics of any run below 100. */
const summary: string[] = [];

const failed: string[] = [];
const rows: string[] = [];
for (const c of combos) {
  process.stderr.write(`\n▶ Lighthouse ${c.name}\n`);
  // lhci adds to the folder rather than replacing it; start clean so old runs don't mix in.
  const dir = join(".lighthouseci/reports", c.name);
  rmSync(dir, { recursive: true, force: true });
  const r = spawnSync("pnpm", ["exec", "lhci", "autorun"], {
    stdio: "inherit",
    env: { ...process.env, LIGHTHOUSE_DEVICE: c.device, LIGHTHOUSE_THEME: c.theme },
  });
  if (r.status !== 0) failed.push(c.name);
  // The lowest score per category across the runs.
  const lhrs = readdirSync(dir)
    .filter((f) => f.endsWith(".report.json"))
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Lhr);
  const scores = CATS.map((k) =>
    Math.round(100 * Math.min(...lhrs.map((l) => l.categories[k]?.score ?? 0))),
  );
  summary.push(
    `### ${r.status === 0 ? "✅" : "❌"} ${c.name}`,
    "",
    "| run | perf | a11y | best | seo | metrics below 100 |",
    "| --- | ---: | ---: | ---: | ---: | --- |",
    ...lhrs.map((l, i) => {
      const s = CATS.map((k) => Math.round(100 * (l.categories[k]?.score ?? 0)));
      const slow = METRICS.map((m) => l.audits[m])
        .filter((a) => a && a.score !== null && a.score < 1)
        .map((a) => `${a!.title} ${a!.displayValue ?? ""} (${Math.round(100 * a!.score!)})`);
      return `| ${i + 1} | ${s.join(" | ")} | ${slow.join(", ") || "-"} |`;
    }),
    "",
  );
  rows.push(`${c.name.padEnd(14)} ${scores.map((s) => String(s).padStart(4)).join(" ")}`);
}

process.stderr.write(
  `\n${"".padEnd(14)} perf a11y best  seo   (lowest of the runs)\n${rows.join("\n")}\n`,
);
// Redraw the README card only from a full run, so it always covers all six setups.
if (!wanted.length)
  process.stderr.write(`\ndocs/lighthouse-score.svg: ${drawBadge().join(", ")}\n`);
// On GitHub Actions the per-run scores show on the run's summary page, no log access needed.
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Lighthouse\n\n${summary.join("\n")}\n`);
if (failed.length) {
  process.stderr.write(`\n✗ Below 100: ${failed.join(", ")}\n`);
  process.exit(1);
}
