/// <reference types="astro/client" />

// For tools that read TypeScript without Astro's own language service, such
// as ESLint. `astro check` resolves the real component and ignores this.
declare module "*.astro" {
  import type { AstroComponentFactory } from "astro/runtime/server/index.js";

  const component: AstroComponentFactory;
  export default component;
}
