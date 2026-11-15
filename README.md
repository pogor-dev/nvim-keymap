# Neovim Keymap

A browser app that draws every default Neovim and [AstroNvim](https://docs.astronvim.com/mappings)
keybinding on an on-screen keyboard, one layer per mode, leader key and prefix, with fuzzy search.

**Live: <https://pogor-dev.github.io/nvim-keymap/>**

> [!WARNING]
> **AI-generated.** This project was written largely with an AI coding assistant (Claude). It has
> been tested, but not exhaustively reviewed. Use it at your own risk: it is provided "as is",
> without warranty of any kind (see [LICENSE](LICENSE)). The keymaps it shows may be incomplete or
> wrong, so double-check against `:map` in Neovim before relying on them.

## ✅ Lighthouse Score

<p align="center">
  <a href="https://pagespeed.web.dev/report?url=https%3A%2F%2Fpogor-dev.github.io%2Fnvim-keymap%2F&form_factor=desktop">
    <img width="710" alt="Neovim Keymap Lighthouse Score" src="docs/lighthouse-score.svg">
  </a>
</p>

CI fails unless every category scores 100 on mobile, tablet and desktop, in both light and dark
themes. `pnpm build && pnpm lighthouse` redraws the image from a full local run.

## Run it

```bash
pnpm install
pnpm dev
```

## Where the keymaps come from

Nothing is read from your disk. The keyboard is built from data bundled with the app:

| Source           | What                                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Vim**          | Every built-in key from Neovim's `:help index` (`src/lib/presets/vim-index.yaml`, regenerated with `pnpm gen:index`), with short names from `src/lib/builtins.ts`. |
| **Neovim 0.12**  | Neovim's own default keymaps (`src/lib/presets/neovim.yaml`).                                                                                                      |
| **AstroNvim v6** | `src/lib/presets/astronvim.yaml`: captured from a stock AstroNvim template, plus the LSP, completion and optional-tool maps from the [AstroNvim docs][astromap].   |

[astromap]: https://docs.astronvim.com/mappings

The leader is `Space` and the local leader `,` (AstroNvim's). Your view preferences are kept in
localStorage (**Clear cached data** in the footer wipes them).

## Key explanations and examples

Selecting a stock Vim key shows a longer explanation and, for ~900 keys (operator + motion pairs included), a before/after preview:
the buffer, cursor, mode and selection before and after pressing it, a `git diff`-style view of
what changed and what landed in the register. The previews aren't hand-drawn: they're recorded
by running each example in a clean Neovim. `scripts/examples/record.ts` starts
`nvim --embed --clean` and drives it over its RPC API (the `neovim` npm client): it types the keys
and reads back the buffer, cursor, mode, selection, register and the `'[`/`']` marks an operator
leaves. No Lua or Vimscript is involved. Neovim is only needed to regenerate the data, never to
run or build the app.

The explanations and example specs live in `scripts/examples/specs.ts` (more in `more-specs.ts`); regenerate
`src/lib/examples.json` after editing them with:

```bash
pnpm gen:examples
NVIM="flatpak run --command=nvim io.neovim.nvim" pnpm gen:examples   # Flatpak Neovim
```

## Using it

- Mode tabs switch between Normal, Insert, Visual and Command (command-line editing keys). Operator-pending motions and text objects
  show as layers after an operator (`y`, `d`, `c`…) in Normal mode.
- Key colors show where a mapping comes from: grey = Vim default, blue = AstroNvim, amber = plugin,
  cyan = LSP. The legend chips toggle each category. Purple keys open a deeper layer (`+N` is how many maps continue).
  Click one, or just type on your real keyboard to walk the layers. `Esc` / `Backspace` go up.
- Type a count first (`10k`, `3dd`, `5<C-a>`) in Normal or Visual mode, or after an operator (`y2w`): the details
  show what the count does, with an example recorded in Neovim (`Esc` clears it). The count
  examples live in `scripts/examples/count-specs.ts`.
- Click (or hold) Ctrl / Alt / Shift / Super to see `<C-…>`, `<M-…>` and shifted layers.
- `Ctrl+K` focuses search. It's fuzzy (Fuse.js) with synonym expansion (close → delete, find →
  search…) and filters: `m:i` mode, `p:copilot` plugin, `src:builtin` source.

## Stack

pnpm · Vite · Vitest · Playwright · TypeScript · SolidJS · Tailwind CSS v4 · Kobalte · Fuse.js

UI components in `src/components/ui` follow the shadcn pattern (copy-in components styled with
Tailwind, `cva` variants and a `cn()` helper) on top of **Kobalte**, the headless, accessible
primitives library for Solid. Base UI and Radix are React-only; Kobalte is what
[solid-ui](https://www.solid-ui.com) (the shadcn port for Solid) is built on, so its components can be
pasted in alongside these.

## Tests

- **Unit (Vitest):** `src/**/*.test.ts` cover key notation, the bundled defaults, categories and search.
- **End-to-end (Playwright):** `e2e/` drives the built app in Chromium: default and AstroNvim keys,
  search, preference persistence, legend filters and the privacy page / CSP. First run: `pnpm exec playwright install chromium`.

## Scripts

| Script                              | What it does                                                              |
| ----------------------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`                          | Dev server                                                                |
| `pnpm build`                        | Type-check and production build                                           |
| `pnpm lint` / `pnpm lint:fix`       | ESLint (typescript-eslint, eslint-plugin-solid, Tailwind class checks)    |
| `pnpm format` / `pnpm format:check` | Prettier (with the Tailwind class sorter)                                 |
| `pnpm typecheck`                    | `tsc -b`                                                                  |
| `pnpm test` / `pnpm test:watch`     | Vitest unit tests                                                         |
| `pnpm test:e2e`                     | Playwright end-to-end tests (production build)                            |
| `pnpm check`                        | Everything CI runs                                                        |
| `pnpm lighthouse [mobile-dark …]`   | Lighthouse CI on `dist/` for each device × theme (run `pnpm build` first) |
| `pnpm lighthouse:badge`             | Redraw `docs/lighthouse-score.svg` from the last Lighthouse reports       |
| `pnpm gen:examples`                 | Re-record key examples with Neovim                                        |
| `pnpm gen:index`                    | Rebuild the built-in key list from `:help index`                          |

VS Code formats on save with Prettier and applies ESLint fixes; the recommended extensions are in
`.vscode/extensions.json`.

TypeScript is pinned to 6.0 because typescript-eslint doesn't support TypeScript 7 yet.

## CI/CD

- **Pull requests** run `.github/workflows/ci.yml`: Prettier check, ESLint, typecheck, Vitest, a
  production build, then Playwright end-to-end tests and an axe (WCAG 2.2 AA) accessibility audit on desktop, tablet and phone in both light and dark themes, plus Lighthouse for the same six device/theme combinations requiring 100 in every category (`lighthouserc.cjs`). `pnpm check` runs the same steps locally,
  except Lighthouse (`pnpm build && pnpm lighthouse`).
- **Pushes to `main`** run `.github/workflows/deploy.yml`: the same checks, then a build with the
  right base path, deployed to GitHub Pages.

One-time setup on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Privacy

Everything runs locally in your browser: no server, no analytics, no cookies, no third-party
requests. A Content Security Policy in `index.html` makes the browser block any request to another
host. The full policy is in the app at `#/privacy` (footer → **Privacy**).

## Disclaimer

This software is AI-generated and provided "as is", without warranty of any kind. You use it at your
own risk; the authors are not liable for any damage or data loss arising from its use.

## License

[MIT](LICENSE)
