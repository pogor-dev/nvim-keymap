import { app } from "~/store";
import { ThemeToggle } from "./ThemeToggle";

const leaderName = (l: string) => (l === " " ? "Space" : l);

export function Toolbar() {
  const { state } = app;
  return (
    <header class="flex flex-wrap items-center gap-3">
      <div class="mr-auto min-w-0">
        <h1 class="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" class="size-6" />
          Neovim Keymap
        </h1>
        <p class="text-xs text-muted-foreground" data-testid="sources">
          Neovim 0.12 + AstroNvim v6 defaults · leader{" "}
          <code class="text-foreground">{leaderName(state.leaderRaw())}</code>
        </p>
      </div>
      <ThemeToggle />
    </header>
  );
}
