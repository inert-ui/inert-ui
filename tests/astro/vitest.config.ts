/// <reference types="vitest/config" />
// Astro components are compiled by Astro's own Vite plugins, so their tests
// run in a project of their own.
import { getViteConfig } from "astro/config";

export default getViteConfig(
  { test: { name: "astro", include: ["*.test.ts"] } },
  { configFile: false, logLevel: "error" },
);
