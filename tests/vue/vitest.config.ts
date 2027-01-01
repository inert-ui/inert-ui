/// <reference types="vitest/config" />
// The test pages are .vue files, written as a consumer writes them, and Vue's
// own Vite plugin compiles them. `environment: "node"` makes the plugin compile
// for the server, which is where the markup is checked.
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

/** Elements of the test pages, and of HTML, that Vue does not know as elements. */
const ELEMENTS = new Set(["test-case", "search"]);

export default defineConfig({
  plugins: [
    vue({ template: { compilerOptions: { isCustomElement: (tag) => ELEMENTS.has(tag) } } }),
  ],
  test: { name: "vue", environment: "node", include: ["*.test.ts"] },
});
