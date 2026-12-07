/// <reference types="vitest/config" />
// Svelte components are compiled by Svelte's own Vite plugin, so their tests
// run in a project of their own. `environment: "node"` makes the plugin
// compile for the server, which is where these components are checked.
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [svelte()],
  test: { name: "svelte", environment: "node", include: ["*.test.ts"] },
});
