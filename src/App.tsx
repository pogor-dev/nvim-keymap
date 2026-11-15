import { Show } from "solid-js";
import { Breadcrumb } from "./components/Breadcrumb";
import { Details } from "./components/Details";
import { Footer } from "./components/Footer";
import { Keyboard } from "./components/Keyboard";
import { LayerList } from "./components/LayerList";
import { Legend } from "./components/Legend";
import { ModeTabs } from "./components/ModeTabs";
import { PrivacyPage } from "./components/PrivacyPage";
import { SearchBox } from "./components/SearchBox";
import { Toolbar } from "./components/Toolbar";
import { PRIVACY, useHash } from "./hooks/useHash";
import { useRealKeyboard } from "./hooks/useRealKeyboard";

export default function App() {
  useRealKeyboard();
  const hash = useHash();

  return (
    <div class="mx-auto flex min-h-screen max-w-[1500px] flex-col gap-4 px-4 py-5 md:px-6">
      <Toolbar />
      <Show when={hash() !== PRIVACY} fallback={<PrivacyPage />}>
        <SearchBox />
        <ModeTabs />
        <div class="flex flex-wrap items-center gap-3">
          <Legend />
          <span class="ml-auto text-xs text-muted-foreground">
            Stock Vim, Neovim and AstroNvim defaults
          </span>
        </div>
        <Breadcrumb />
        <Keyboard />
        <div class="grid gap-4 md:grid-cols-2">
          <LayerList />
          <Details />
        </div>
      </Show>
      <Footer />
    </div>
  );
}
