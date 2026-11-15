import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import solid from "vite-plugin-solid";
import type { Plugin } from "vite";
import { parse } from "yaml";
import { defineConfig } from "vitest/config";

/** Import `.yaml` files as their parsed data (the keymap presets). */
const yaml = (): Plugin => ({
  name: "yaml",
  transform(code, id) {
    if (!/\.ya?ml$/.test(id)) return null;
    // JSON.parse of a string literal parses much faster than the same data as a JS object literal.
    const json = JSON.stringify(JSON.stringify(parse(code)));
    return { code: `export default JSON.parse(${json});`, map: null };
  },
});

export default defineConfig({
  // GitHub Pages serves project sites from /<repo>/; the deploy workflow sets BASE_PATH.
  base: process.env.BASE_PATH ?? "/",
  plugins: [solid(), tailwindcss(), yaml()],
  json: { stringify: true },
  resolve: {
    alias: { "~": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
