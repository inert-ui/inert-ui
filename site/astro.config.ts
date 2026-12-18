// inertui.dev: static pages, built ahead of time. See site/README.md.
import fs from "node:fs";
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";
import starlightLlmsTxt from "starlight-llms-txt";
import { search, site } from "./src/data/copy.ts";
import { generate } from "./src/generate/index.ts";
import { llms } from "./src/generate/llms.ts";
import { modified } from "./src/generate/modified.ts";
import { sidebar } from "./src/generate/sidebar.ts";

// The pages worked out from the library are written before anything reads them.
generate();

export default defineConfig({
  site: site.home,
  integrations: [
    // Starlight adds a sitemap of its own unless there is one. This one also
    // says when each page last changed.
    sitemap({
      serialize(item) {
        const lastmod = modified(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    starlight({
      title: site.name,
      description: search.description,
      // Titles, the picture of a link preview and JSON-LD, page by page.
      routeMiddleware: "./src/head.ts",
      // Fonts are served by the site. The library comes in as a consumer has it.
      customCss: [
        "./src/styles/layers.css",
        "@fontsource-variable/inter",
        "@fontsource-variable/jetbrains-mono",
        "inert-ui",
        // The icons are a stylesheet of their own. The component pages draw them.
        "inert-ui/css/icon.css",
        "./src/styles/site.css",
      ],
      components: {
        SiteTitle: "./src/components/frame/SiteTitle.astro",
        SocialIcons: "./src/components/frame/Links.astro",
        ThemeSelect: "./src/components/frame/ThemeToggle.astro",
        PageTitle: "./src/components/frame/PageTitle.astro",
        Footer: "./src/components/frame/Footer.astro",
      },
      sidebar,
      head: [
        // Starlight prints data-theme="dark" and lets its script correct it.
        // Without the script, the reader's own setting decides.
        { tag: "noscript", content: "<style>:root{color-scheme:light dark!important}</style>" },
      ],
      plugins: [starlightLlmsTxt()],
    }),
    {
      // The plugin's llms.txt only links its two big files. Ours lists every
      // page with a description, and takes its place in what was built.
      name: "llms-index",
      hooks: {
        "astro:build:done": ({ dir }) => {
          fs.writeFileSync(new URL("llms.txt", dir), llms(site.home));
        },
      },
    },
  ],
});
