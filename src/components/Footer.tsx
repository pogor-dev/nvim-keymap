import { PRIVACY } from "~/hooks/useHash";
import { app } from "~/store";
import { Kbd } from "./ui/Kbd";

export function Footer() {
  const { actions } = app;
  return (
    <footer class="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-xs text-muted-foreground">
      <span class="hidden md:inline">
        Type on your real keyboard to walk the layers · <Kbd>Esc</Kbd> back · <Kbd>Ctrl</Kbd>{" "}
        <Kbd>K</Kbd> search
      </span>
      <span class="flex flex-wrap items-center gap-x-4 gap-y-1 md:ml-auto">
        <span>Runs offline · nothing leaves your computer</span>
        <a
          href={PRIVACY}
          class="hover:text-foreground"
          title="Generated with AI and provided as is. Use at your own risk."
        >
          AI-generated · use at your own risk
        </a>
        <a href={PRIVACY} class="hover:text-foreground">
          Privacy
        </a>
        <span>MIT License</span>
        <button type="button" class="hover:text-foreground" onClick={() => actions.clearAll()}>
          Clear cached data
        </button>
      </span>
    </footer>
  );
}
