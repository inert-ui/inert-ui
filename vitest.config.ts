import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      { test: { name: "unit", include: ["tests/unit/**/*.test.{ts,tsx}"] } },
      "tests/solid/vitest.config.ts",
      "tests/astro/vitest.config.ts",
      "tests/svelte/vitest.config.ts",
      "tests/vue/vitest.config.ts",
    ],
  },
});
