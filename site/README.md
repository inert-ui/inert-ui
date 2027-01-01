# The site

inertui.dev: a home page, the docs, a page per component and the recipes. Static files built by Astro and Starlight. It uses the library the way a consumer does.

## Run it

```
pnpm build             at the repository's root: the site imports the built library
pnpm --dir site dev
pnpm apps site         builds the site as CI does
```

`tests/apps/site.spec.ts` tests the built files, in three engines.

## Where things are

| Path | What it is |
|---|---|
| `src/content/docs/index.mdx` | The home page: which parts it has, in order. |
| `src/components/home/` | The parts of the home page. See "The home page". |
| `src/content/docs/docs/` | The written docs pages, a page for each framework, the comparison and the recipes. Their addresses start with `/docs`. |
| `src/data/questions.ts` | The FAQ's questions and answers. The FAQ page and the `FAQPage` data in its head are both written from it. |
| `src/written/components/<name>.mdx` | What a person writes for a component page: an opening, Basic example, Examples, Keyboard, Accessibility. |
| `src/generate/` | Writes one page per component before Starlight reads its content, from `components/`, `snippets/` and `css/`. Those pages are not in git. |
| `src/generate/pages.ts` | Which components each page documents. A new component is added here. |
| `src/generate/sidebar.ts` | The sidebar's groups and pages. Starlight and `llms.txt` both read it. |
| `src/data/copy.ts` | Every string of the frame and the home page, and what the head of a page says to a search engine. |
| `src/head.ts` | Changes the head Starlight writes, page by page. See "What a search engine reads". |
| `src/generate/modified.ts` | When each page last changed, for the sitemap. |
| `public/og.png` | The picture a link to the site is shown with. `pnpm og` makes it from the built home page. |
| `src/data/facts.ts`, `stars.ts` | The facts in the hero's table, and the star count, asked for at build with no token. |
| `src/data/stargazers.ts` | How GitHub is asked for the star count and how the count is written. The build and the page's script share it. |
| `src/data/frameworks.ts` | The frameworks and what else the library works with, each with its mark from the `simple-icons` package. |
| `src/components/frame/` | The parts of Starlight the site replaces. |
| `src/styles/` | `layers.css` declares the layer order first; `site.css` is the site's stylesheet. |

The site reads four things outside its own folder: `components/`, `snippets/`, `css/` and `CHEATSHEET.md`. Never `docs/`.

## The home page

Top to bottom: the hero, the overlays, the note on styling, the forms, the data, the notes on motion and JavaScript, then three cards into the docs. The groups of working examples are `Overlays.astro`, `Forms.astro` and `Data.astro`, and a note is `Note.astro`.

- A group is a `Section` of `Tile`s. A tile names its component with a link to its page, shows the HTML the browser gives it, and holds the component on a stage. `Tile` takes the page's name from `src/generate/pages.ts`, so a tile cannot link to a page that is not there.
- One example needs the optional script: the toast's button is a command (`--in-show`), answered by `inert-ui/commands`, and `Toasts.astro` is the corner it is shown in. With scripting off the button is not shown and the tile prints a toast open. Everything else works with scripting off.
- The theme switch (`Theme.astro`) is two radios and one `:has()` rule, read from `themes/ledger.css` at build. It restyles every element with the class `demo`, which is every stage, and nothing else.
- What moves is CSS, in `src/styles/site.css` under "What moves on the home page": the hero arrives a part at a time, and a part under it rises as it is scrolled to, where the browser has `animation-timeline: view()`. None of it runs under reduced motion, and the page reads the same without it.
- Every string is in `src/data/copy.ts`.

The page does not move under the reader, and tests hold each of these:

- Nothing above the theme switch takes its size from the theme, so the switch stays under the pointer when it is pressed. That is why the note on styling comes before the forms.
- A component that changes height as it is used keeps room for its tallest state. The tab panels are the same height. The accordion's states are each printed once more, hidden and inert, in the same grid cell (`tile-states`), so the tile is as tall as the tallest of them at any width.
- On a phone nothing reaches out of its box and the page does not scroll sideways, from 320px up, in both themes. The table is cards there (`inMobile="cards"`), and the code blocks scroll inside themselves.

## A component page

Top to bottom: the title, the summary and the level; the component, working; Basic example with a tab per framework; Plain HTML from `snippets/`; Styling; Examples; Keyboard; Accessibility; Component API; Standards.

The API tables (Props, Markup, States) and the Standards are generated from the description, so a page cannot disagree with the package. A test fails if a description has a prop that no page shows.

An example that differs between frameworks is one code block marked `example`, with a part for each framework that differs. `src/generate/examples.ts` turns it into tabs and writes the import line.

## How the docs pages are written

They are developer documentation, not a landing page.

1. Full sentences that say what a thing does and how to use it. Start with what the reader does: pass, set, add, use. "Pass the button that opens the dialog as `inTrigger`."
2. No slogans and no rhythm. Say the fact.
3. Say the detail a developer needs: the default, the accepted values, which browsers support it, and what happens in a browser that does not.
4. No line that only restates its heading. No introduction to a table or a code block unless it adds something.
5. Standard terms: prop, attribute, default, selector, element. The library's own word "prints" stays.
6. Where frameworks differ, say how in one sentence and show the code per framework.
7. Every claim can be checked in the repository or in a browser. A claim about focus or the keyboard is tested or tried before it is written.

Words: say "UI library", "component library", "HTML and CSS", and a framework by its name: these are what people search with (see "What a search engine reads"). Say "without client-side JavaScript" when the browser is what is meant, "server-safe" or "stays a server component", "opt-in JS", "plain HTML", "40 CSS variables", "composed". A page never counts the JavaScript on it ("JavaScript: 0"): a server component can run plenty of it.

It does not say "works in Safari" for anything that was only run in Playwright's WebKit.

## What a search engine reads

`src/head.ts` runs for every page and changes its head:

- **Title.** The home page has its own. A component page is "Dialog UI component in HTML and CSS, for React, Solid, Astro and Svelte". Every other page keeps "Title | inert-ui".
- **Description.** A component page's description is the opening a person wrote for it, in whole sentences, and ends with "Works without client-side JavaScript in …". `llms.txt` has the same opening without that ending.
- **Picture.** Every page has `og:image`, which is `public/og.png`. Run `pnpm og` after the hero changes.
- **JSON-LD.** The home page describes the site and the library. A docs page describes itself and the pages above it. The FAQ also lists its questions and answers.

A page is named for what people search for. A framework's page has its own `<title>` in its frontmatter (`head`), such as "A React UI library for Server Components and Next.js". A recipe is named after htmx's example of the same pattern, with "with htmx": "Click to edit with htmx", not "A card that turns into its form". The sidebar's labels are shorter.

A guide, in `src/content/docs/docs/guides/`, builds one pattern in HTML and CSS with no library, and is named for the search: "A bottom sheet in HTML and CSS". Its headings end with "Browser support", "The whole page" and "With inert-ui". "The whole page" is one complete file in a code block, and a test opens that file with scripting off. The guides' overview lists every guide.

The comparison states facts about other libraries, on its overview and on a page each for shadcn/ui and daisyUI. Check them against those libraries' documentation when you change one, and update the month it names. Each page says when the other library is the better choice.

The words in titles and descriptions come from keyword data (Google's Keyword Planner, December 2026). People search for a "UI component library", an "HTML" or "CSS" one, a "React UI library", and for a library by its name. Almost nobody searches for "HTML-first" or "no-JS", so those are not what a title leads with. "Without client-side JavaScript" stays in descriptions, because it is what sets the library apart.

The sitemap has a date for each page: the last commit that touched the files the page is made from (`src/generate/modified.ts`). It needs the repository's history, so `site.yml` checks out all of it. A checkout of one commit builds a sitemap without dates.

## The look

- Colour comes from the library's variables only. The site sets none of its own, so it is also the proof that the default can be restyled.
- Ink draws the structure. The accent marks what can be pressed and where you are. No grey text for labels.
- Live examples sit in an element with Starlight's `not-content` class, so the docs' styles do not reach into them.
- Every live example works with scripting off, and a test says so. The pages carry Starlight's script; the components do not need it. A button that is a command is the exception: it is not shown with scripting off.

## The typefaces

Every page asks for its two typefaces in its head (`<link rel="preload">`, written by `src/head.ts`), so they are there for the first paint. Without it the page is drawn in a fallback face and drawn again, and the top bar jumps on every page.

`public/_headers` tells a browser to keep everything under `/_astro/` for a year. Those files have a hash of their content in their name, so a changed file has a new name. Cloudflare reads the file when it serves the site.

## The star count

The Star button shows the count the page was built with. In a browser, `src/components/frame/stars.ts` asks GitHub's public API for the count of the moment and writes it in its place, so a new star shows without a build. Without script, or when GitHub gives nothing, the built count stays.

- No token is sent. The count is public, and GitHub answers each visitor 60 times an hour.
- The answer is kept in the browser's `localStorage`: a count for five minutes, a refusal for one. A visitor who reads ten pages asks GitHub once.
- It is the one request a page makes to another host, so GitHub sees that a visitor opened the site. A test names the address and allows no other.

## Public as it is

- Static files only. No server code, no environment variable, no secret. `wrangler.jsonc` names an assets directory and nothing else.
- `.github/workflows/site.yml` builds it and deploys it to Cloudflare on every push to `main`. The token and the account are two secrets of the repository, never in a file.
- No page asks another host for anything but the star count (see above): the typefaces are served by the site, and there is no analytics script, badge image or CDN. A test checks the built files for requests to another host, for key shapes and for people's addresses.
- `robots.txt` allows everything. `llms.txt`, `llms-full.txt` and `llms-small.txt` are written at build and are not files in the repository. `src/generate/llms.ts` writes `llms.txt` in the shape of llmstxt.org: a summary, then every page of the sidebar with a link and its description. The `starlight-llms-txt` plugin writes the other two from the pages' text.
