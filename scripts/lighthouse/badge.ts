// Draws docs/lighthouse-score.svg (the README's score card) from the Lighthouse reports in
// .lighthouseci/reports/<device>-<theme>/. Each gauge is the worst of the six device × theme
// medians, so the card never shows a better score than some setup actually got.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const REPORTS = join(root, ".lighthouseci/reports");
const OUT = join(root, "docs/lighthouse-score.svg");

const CATEGORIES = [
  ["performance", "Performance"],
  ["accessibility", "Accessibility"],
  ["best-practices", "Best Practices"],
  ["seo", "SEO"],
] as const;

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor((s.length - 1) / 2)]!;
};

export function drawBadge(): string[] {
  const combos = existsSync(REPORTS) ? readdirSync(REPORTS) : [];
  if (!combos.length) throw new Error("No reports: run `pnpm build && pnpm lighthouse` first.");
  const scores = CATEGORIES.map(([id]) =>
    Math.min(
      ...combos.map((c) => {
        const runs = readdirSync(join(REPORTS, c))
          .filter((f) => f.endsWith(".report.json"))
          .map((f) => JSON.parse(readFileSync(join(REPORTS, c, f), "utf8")))
          .map((l: { categories: Record<string, { score: number }> }) => l.categories[id]!.score);
        return Math.round(100 * median(runs));
      }),
    ),
  );

  const W = 710;
  const step = W / CATEGORIES.length;
  const R = 42;
  const C = 2 * Math.PI * R;
  // Lighthouse's own colours: green ≥ 90, orange ≥ 50, red below.
  const tone = (s: number) => (s >= 90 ? "pass" : s >= 50 ? "avg" : "fail");
  const gauges = CATEGORIES.map(([, label], i) => {
    const s = scores[i]!;
    const cx = step * i + step / 2;
    return `
  <g class="${tone(s)}" transform="translate(${cx} 70)">
    <circle r="${R}" class="track"/>
    <circle r="${R}" class="arc" stroke-dasharray="${((C * s) / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90)"/>
    <text class="score" y="12">${s}</text>
    <text class="label" y="${R + 34}">${label}</text>
  </g>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="190" viewBox="0 0 ${W} 190" role="img" aria-label="Lighthouse: ${CATEGORIES.map(([, l], i) => `${l} ${scores[i]}`).join(", ")}">
  <style>
    text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; text-anchor: middle; fill: #1f2328; }
    .score { font-size: 34px; font-weight: 600; }
    .label { font-size: 16px; }
    .note { font-size: 12px; fill: #59636e; }
    circle { fill: none; stroke-width: 8; }
    .track { stroke: #d1d9e0; }
    .arc { stroke-linecap: round; }
    .pass .arc { stroke: #0cce6b; } .pass .score { fill: #008a3e; }
    .avg .arc { stroke: #ffa400; } .avg .score { fill: #c33300; }
    .fail .arc { stroke: #ff4e42; } .fail .score { fill: #cc0f00; }
    @media (prefers-color-scheme: dark) {
      text { fill: #f0f6fc; } .note { fill: #9198a1; } .track { stroke: #3d444d; }
      .pass .score { fill: #0cce6b; } .avg .score { fill: #ffa400; } .fail .score { fill: #ff4e42; }
    }
  </style>${gauges}
  <text class="note" x="${W / 2}" y="182">Lowest of mobile, tablet and desktop × light and dark (Lighthouse CI)</text>
</svg>
`;
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, svg);
  return CATEGORIES.map(([, l], i) => `${l} ${scores[i]}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.stderr.write(`docs/lighthouse-score.svg: ${drawBadge().join(", ")}\n`);
}
