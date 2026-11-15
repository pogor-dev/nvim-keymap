import { Match, Switch } from "solid-js";
import { cycleTheme, theme } from "~/lib/theme";

const LABEL = { system: "System theme", light: "Light theme", dark: "Dark theme" } as const;

/** One button that cycles System → Light → Dark; the icon shows the current choice. */
export function ThemeToggle() {
  const next = () => ({ system: "light", light: "dark", dark: "system" })[theme()];
  return (
    <button
      type="button"
      onClick={cycleTheme}
      class="inline-flex size-9 items-center justify-center rounded-md border text-muted-foreground hover:bg-accent hover:text-foreground"
      aria-label={`${LABEL[theme()]} (switch to ${next()})`}
      title={`${LABEL[theme()]}: click for ${next()}`}
      data-theme-pref={theme()}
    >
      <svg
        viewBox="0 0 24 24"
        class="size-4"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <Switch>
          <Match when={theme() === "system"}>
            <rect x="3" y="4" width="18" height="12" rx="2" />
            <path d="M8 20h8M12 16v4" />
          </Match>
          <Match when={theme() === "light"}>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </Match>
          <Match when={theme() === "dark"}>
            <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
          </Match>
        </Switch>
      </svg>
    </button>
  );
}
