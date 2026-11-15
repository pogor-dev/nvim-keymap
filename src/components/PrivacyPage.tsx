import type { JSX } from "solid-js";

function Section(props: { title: string; children: JSX.Element }) {
  return (
    <section class="space-y-2">
      <h2 class="text-base font-semibold text-foreground">{props.title}</h2>
      <div class="space-y-2">{props.children}</div>
    </section>
  );
}

export function PrivacyPage() {
  return (
    <article class="mx-auto w-full max-w-2xl space-y-6 py-4 text-sm leading-relaxed text-muted-foreground">
      <div>
        <a href="#/" class="text-xs hover:text-foreground">
          ← Back to the keyboard
        </a>
        <h1 class="mt-3 text-2xl font-semibold tracking-tight text-foreground">
          Privacy &amp; disclaimer
        </h1>
        <p class="mt-1 text-xs">Last updated 15 November 2026</p>
      </div>

      <p class="rounded-lg border bg-card p-4 text-foreground">
        Neovim Keymap runs entirely on your computer. It has no server, no accounts, no analytics
        and no tracking. Nothing you do in it ever leaves your machine.
      </p>

      <section id="ai" class="space-y-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4">
        <h2 class="text-base font-semibold text-foreground">AI-generated, use at your own risk</h2>
        <p>
          This app was written largely with an AI coding assistant. It has been tested but not
          exhaustively reviewed, and the keymaps shown may be incomplete or wrong. Check anything
          important against <code>:map</code> in Neovim.
        </p>
        <p>
          The software is provided "as is", without warranty of any kind, under the MIT license. You
          use it at your own risk, and the authors are not liable for any damage or data loss
          arising from its use.
        </p>
      </section>

      <Section title="What the app reads">
        <p>
          Nothing. The default Vim, Neovim and AstroNvim keymaps and the key examples are bundled
          with the app. It never reads or writes your files or folders.
        </p>
      </Section>

      <Section title="Where it is processed">
        <p>
          All parsing, searching and drawing happens in your browser tab. The app is served as
          static files with every script, style and icon bundled in; it loads no fonts, scripts or
          images from other sites.
        </p>
        <p>
          A Content Security Policy built into the page tells the browser to refuse any network
          request to a host other than the one serving the app, so even a bug could not send your
          data elsewhere.
        </p>
      </Section>

      <Section title="What is stored, and where">
        <p>
          The app keeps your view preferences (selected mode, hidden categories) in your browser's
          localStorage, on this device only.
        </p>
        <p>
          Browsers keep this per site and never share it with other sites. Use{" "}
          <b class="text-foreground">Clear cached data</b> at the bottom of the main page, or clear
          the site's data in your browser settings, to delete all of it.
        </p>
      </Section>

      <Section title="Cookies and third parties">
        <p>The app sets no cookies and includes no third-party services or SDKs.</p>
      </Section>

      <Section title="Changes">
        <p>
          The app is open source under the MIT license, so you can check every claim here in its
          source. Any change to this policy will be made in that same repository.
        </p>
      </Section>
    </article>
  );
}
