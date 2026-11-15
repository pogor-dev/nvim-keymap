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
    <div class="mx-auto flex min-h-dvh max-w-375 flex-col gap-4 px-3 py-5 sm:px-4 md:px-6">
      <Toolbar />
      <main class="flex flex-col gap-4">
        <Show when={hash() !== PRIVACY} fallback={<PrivacyPage />}>
          <SearchBox />
          <ModeTabs />
          <div class="flex flex-wrap items-center gap-3">
            <Legend />
            <span class="ml-auto hidden text-xs text-muted-foreground sm:inline">
              Stock Vim, Neovim and AstroNvim defaults
            </span>
          </div>
          <Breadcrumb />
          <Keyboard />
          <div class="grid gap-4 md:grid-cols-2">
            <div class="order-2 min-w-0 md:order-1">
              <LayerList />
            </div>
            <div class="order-1 min-w-0 md:order-2">
              <Details />
            </div>
          </div>
        </Show>
      </main>
      <Footer />
    </div>
  );
}
