/// <reference types="vitest/config" />
// Solid compiles its own JSX, so its tests run in a project of their own.
// `environment: "node"` is what makes the plugin compile for the server, which
// is where these components are checked: rendered to a string, no hydration keys.
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [solid()],
  test: { name: "solid", environment: "node", include: ["*.test.tsx"] },
});
