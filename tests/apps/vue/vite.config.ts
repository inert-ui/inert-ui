// Vite and Vue, rendered on the server and hydrated: the smallest setup that
// does both, with no framework on top.
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  // Nothing here mentions inert-ui. On the server Vite leaves a dependency to
  // Node, and Node cannot import a stylesheet; the package answers that itself.
  plugins: [vue()],
  build: { outDir: "dist/client" },
});
