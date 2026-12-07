// SvelteKit, built to static files: every page is rendered on the server at
// build time and hydrated in the browser.
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";

// Nothing here mentions inert-ui: a consumer should not have to.
export default defineConfig({ plugins: [sveltekit({ adapter: adapter() })] });
