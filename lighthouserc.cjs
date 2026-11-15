// Lighthouse CI: audits the production build (dist/) and fails CI when any category scores
// below 100. `pnpm lighthouse` (scripts/lighthouse.ts) runs it once per device and theme:
//   LIGHTHOUSE_DEVICE = mobile | tablet | desktop   LIGHTHOUSE_THEME = light | dark
const device = process.env.LIGHTHOUSE_DEVICE ?? "mobile";
const theme = process.env.LIGHTHOUSE_THEME ?? "light";

/** Lighthouse settings per device; mobile and tablet use its slow-4G, 4× CPU phone throttling. */
const DEVICES = {
  mobile: {}, // Lighthouse's default: a mid-range phone, 412×823
  tablet: {
    formFactor: "mobile",
    screenEmulation: {
      mobile: true,
      width: 800,
      height: 1280,
      deviceScaleFactor: 2,
      disabled: false,
    },
  },
  desktop: { preset: "desktop" },
};

module.exports = {
  ci: {
    collect: {
      staticDistDir: "./dist",
      // The hash routes (#/privacy) are the same page, so one URL covers the app.
      url: ["/"],
      // Five runs: shared CI machines are noisy, and the median of five is much steadier than of three.
      numberOfRuns: 5,
      settings: {
        ...DEVICES[device],
        // Lighthouse has no colour-scheme option; Chrome's blink setting makes the page see
        // prefers-color-scheme: dark (0) or light (1).
        chromeFlags: `--no-sandbox --headless=new --blink-settings=preferredColorScheme=${theme === "dark" ? 0 : 1}`,
      },
    },
    assert: {
      // Every category must score 100. "median" judges the middle of the 5 runs, so one noisy
      // run can't pass or fail the build on its own.
      assertions: {
        "categories:performance": ["error", { minScore: 1, aggregationMethod: "median" }],
        "categories:accessibility": ["error", { minScore: 1, aggregationMethod: "median" }],
        "categories:best-practices": ["error", { minScore: 1, aggregationMethod: "median" }],
        "categories:seo": ["error", { minScore: 1, aggregationMethod: "median" }],
      },
    },
    upload: {
      // Reports stay on disk (uploaded as a CI artifact), never sent anywhere.
      target: "filesystem",
      outputDir: `.lighthouseci/reports/${device}-${theme}`,
    },
  },
};
