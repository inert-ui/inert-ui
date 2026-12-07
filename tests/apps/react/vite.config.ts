// Vite and React, rendered on the server and hydrated: the smallest setup
// that does both, with no framework on top.
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Nothing here mentions inert-ui. On the server Vite leaves a dependency to
  // Node, and Node cannot import a stylesheet; the package answers that itself.
  plugins: [react()],
  build: { outDir: "dist/client" },
});
