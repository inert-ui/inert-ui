# Spec: tooling and package layout

The library is TypeScript-first. Everything below is in the repository and runs in CI.

## Tools

| Need | Choice | Why |
|---|---|---|
| Runtime | Node, current LTS | Build and tests only. Nothing ships to run in Node. |
| Package manager | pnpm | Fast, strict, workspace-ready if the site becomes a workspace. |
| Language for tooling | TypeScript | Descriptions and the generator are typed. |
| CSS | Plain CSS: nesting, `@layer`, `:where()`, `light-dark()`, `color-mix()` | No preprocessor. The source should read like what ships. |
| CSS bundling | Lightning CSS, as a dev dependency | Resolves `@import`, minifies. No syntax lowering below the browser floor. |
| Browser tests | Playwright: Chromium, WebKit, Firefox | JavaScript can be disabled per context. |
| Unit tests | Vitest | Generator, token test, naming test. One project per framework, each with that framework's own compiler. |
| Linting | ESLint, with typescript-eslint and `@eslint/css` | One tool for the code and the stylesheets. |
| Formatting | Prettier | 100 columns. `.astro` files through `prettier-plugin-astro`. |
| Building the apps, running the tests | Vite | It is what Astro, Solid and Vitest are built on. It does not bundle the library: see below. |
| Checking the package | publint | Reads `package.json` against what is actually packed. |
| Site | Astro | Server-rendered, zero client JS by default. |
| CI | GitHub Actions | Runs every test on each push. Keeps screenshots from a pull request for three days and traces from a failed job for seven. |

Do not add: a CSS framework, a preprocessor, a component framework in the core, a runtime dependency of any kind. The published package has **zero runtime dependencies**. Framework packages are optional peer dependencies.

## How it is set up

- **TypeScript, strict, and nothing compiles it for tooling.** Node 22.18 or later runs `.ts` files directly by stripping the types, so scripts are run as `node scripts/build.ts`. That only works for syntax that can be erased, which `erasableSyntaxOnly` in `tsconfig.json` enforces: no enums, no parameter properties, no namespaces. Relative imports carry the `.ts` extension. `pnpm typecheck` is `tsc` with `noEmit`.
- **Lightning CSS** bundles `css/index.css` into `dist/inert-ui.css` and `dist/inert-ui.min.css`. No `targets` are set: nothing is lowered below what the source says. Each source file is also copied to `dist/css/` unchanged, for per-component imports. The bundler folds away the layer order statement, so the build writes it back at the top of each bundle.
- **The package build** is `pnpm build`: the CSS bundles, then the generator, then `generator/compile.ts`, which uses the TypeScript compiler to turn `generated/react/` into `dist/react/*.js` and `*.d.ts`. Each compiled file keeps the import of its own stylesheet (`../css/button.css`); declarations do not. `package.json` stays `private` until the first release so nothing is published by accident.
- **ESLint** lints everything, with one config, `eslint.config.ts`. TypeScript gets typescript-eslint's strict, type-aware rules. The stylesheets get `@eslint/css`. Formatting is Prettier's and none of it is linted.
- **The support rule is a lint rule.** `css/use-baseline` fails a stylesheet that uses a property, selector or at-rule that is not Baseline. An enhancement, which by definition is narrower, has to be named in the `enhancements` list in `eslint.config.ts` with a line saying what happens without it. Adding to that list is a decision: record it in `platform.md`.
- **Generated components are linted too,** with a rule that forbids importing state, effects or context from React or Solid. Rule 7 in `AGENTS.md` is enforced, not only written down. `pnpm lint` builds first, because the apps are linted against the built package.
- **Why Vite does not build the library.** Its library mode writes every imported stylesheet into one CSS file and removes the imports from the JavaScript. A component importing its own stylesheet is what makes one import line enough, so that would undo it. The library is not bundled at all: `generator/compile.ts` turns each generated file into one output file with the TypeScript compiler and leaves the stylesheet imports where they are. Vite is used where a bundle is the point: the apps, and the framework compilers the tests need.
- **Three type checks, because there are three kinds of JSX.** `pnpm typecheck` runs `tsc` for the repository and React, `tsc -p tests/solid` for Solid, whose JSX is not React's, and `astro check --root tests/astro` for `.astro` files, which only Astro's own checker reads. `generated/solid/` carries a `tsconfig.json` written by the generator.
- **A fourth type check for Svelte.** `svelte-check --tsconfig tests/svelte/tsconfig.json` reads the generated `.svelte` files and the test cases. Svelte's tests are a Vitest project of their own, `tests/svelte`, compiled by `@sveltejs/vite-plugin-svelte` for the server. ESLint does not read `.svelte` files; Prettier formats the hand-written ones in `tests/` with `prettier-plugin-svelte`, and leaves templates that are printed exactly alone.
- **The repository is a pnpm workspace.** The library is the root package. `tests/apps/*` and `examples/*` are apps that depend on it. One lockfile covers all of them.
- **The apps get the library as packed, not as a link.** `pnpm apps` runs `npm pack`, unpacks the tarball into each app's `node_modules/inert-ui`, checks the app's types against the published declarations and builds it with its own toolchain. A link to the repository would hide a file missing from `"files"` or a wrong path in `"exports"`. `pnpm install` puts the link back, so run `pnpm apps` after it.
- **`.gitattributes` forces LF.** Without it a Windows checkout turns every file to CRLF and the format check fails on a clean clone.
- **Vitest** runs `tests/unit/`: the CSS rules (layers, zero specificity, tokens only, imports, ownership), the built bundle, and the generator.
- **Playwright Test** runs `tests/browser/`, one project per engine, with scripting disabled and reduced motion for every test. No retries: a test that passes on the second try is wrong. Assertions that read a style use `expect(locator).toHaveCSS()`, which waits; a single read in the frame of a change can return a transition's starting value.
- **A second Playwright suite, `playwright.apps.config.ts`,** drives the built apps, with scripting on where hydration and callbacks are checked. It runs one test at a time, because the kitchen sink keeps its list in the server's memory.
- **Prettier** covers code only, at 100 columns, because the default 80 breaks `:where()` selectors across lines. It skips prose (`*.md`), and the fixtures in `html/` (their whitespace is part of the contract).
- **The dev server reads the source stylesheets** on every request (`INERT_CSS=source`, the default for `pnpm dev`), so there is no build step while authoring. The browser tests default to the built bundle (`dist`); CI also runs Chromium against the minified one (`min`).
- **The lockfile is committed** and CI installs with `--frozen-lockfile`. After changing a dependency, run `pnpm install` and commit `pnpm-lock.yaml`.

`pnpm links` checks the standards the descriptions link to (`components/standards.ts`): each page must answer, and the part of it a link points at must exist. It needs the network, so it is not part of `pnpm check`; run it after adding a link, and the scout runs it.

The fixture server takes three query parameters on any fixture: `?theme=ledger` loads a theme from `themes/`, `?debug` loads the debug stylesheet, and `?reverse` links every library file separately, last first. `html/demo.html` shows every component together; `html/mistakes.html` is wrong on purpose.

Environment variables: `INERT_CSS` (`source`, `dist`, `min`), `PORT`, `ENGINE` for the screenshot script (`chromium`, `webkit`, `firefox`), and `BROWSER_PATH` to point Chromium at a binary already on the machine.

Two limits when scripting is off: Playwright stalls on a click aimed at an element that is mid-transition (hence reduced motion), and `page.addStyleTag` never resolves (a consumer stylesheet is passed as `?css=…` and the fixture server writes it after the library's).

## Repository layout

```
css/
  tokens.css            the 40 system tokens
  base.css              the few global rules
  control.css           shared recipe: one height for controls
  button.css …          one file per component
  debug.css             opt-in mistakes outliner
  index.css             imports everything
html/
  button.html …         canonical markup per component (fragments)
components/
  button.ts …           descriptions (layer 2 single source)
generator/
  index.ts              reads components/, writes generated/
  react.ts solid.ts astro.ts svelte.ts vue.ts    one template per framework
  runtime/              helpers the components import, copied beside them
  composed/             the components written by hand, once per framework
  compile.ts            turns generated/ into dist/
  cheatsheet.ts         writes CHEATSHEET.md
snippets/               plain HTML to copy, one file per component
generated/              build output, not committed: react/, solid/, astro/, svelte/, vue/
types/                  typings for HTML a framework does not know yet
skills/                 agent skills
themes/                 ledger.css, the worked theming example
scripts/
  build.ts dev.ts server.ts page.ts shots.ts paths.ts
  apps.ts               packs the library into each app and builds it
  static.ts             serves a folder of built files
  links.ts scout.ts     the link check and the scout's data
  bots/                 the check, review and triage bots
tests/
  unit/                 Vitest: the CSS rules, the build, React
  solid/                Vitest with Solid's compiler
  astro/                Vitest with Astro's compiler; cases/ holds the pages it renders
  svelte/               Vitest with Svelte's compiler; cases/ holds the pages it renders
  vue/                  Vitest with Vue's compiler; cases/ holds the pages it renders, as .vue files
  browser/              Playwright, scripting off, against html/
  apps/                 the test apps, and the Playwright tests for them, the examples and the site
examples/
  kitchen-sink/         the Next.js app the README links to
  htmx/                 the htmx recipes, an Astro app on a Cloudflare Worker
site/                   inertui.dev
docs/
```

Not there yet: `enhance/` for the optional JS.

## The published package

One package, `inert-ui`, with subpath exports. As built:

```jsonc
{
  "name": "inert-ui",
  "type": "module",
  "sideEffects": ["**/*.css"],
  "exports": {
    ".":            "./dist/inert-ui.css",
    "./min.css":    "./dist/inert-ui.min.css",
    "./css/*":      "./dist/css/*",
    "./debug.css":  "./dist/css/debug.css",
    "./themes/*":   "./themes/*",
    "./react":      { "types": "./dist/react/index.d.ts", "default": "./dist/react/index.js" },
    "./solid":      { "types": "./dist/solid/index.d.ts", "solid": "./dist/solid/index.js", "default": "./dist/solid/index.js" },
    "./astro":      { "types": "./dist/astro/index.d.ts", "default": "./dist/astro/index.js" },
    "./types/*":    "./dist/types/*"
  },
  "imports": {
    "#css/*":       { "node-addons": "./dist/no-css.js", "default": "./dist/css/*" }
  },
  "peerDependencies": { "react": ">=19", "solid-js": ">=2", "@solidjs/web": ">=2", "astro": ">=7" }
}
```

Every peer dependency is optional. The ranges are the versions it was tested with: React 19.3, Solid 2.0, Astro 7.4. Widen one only after running the apps on the older version.

What each target ships, and why:
- **React:** compiled JavaScript and declarations, with no `"use client"` directive. One output serves the server and the browser. The one file with effects, behind `inOpen`, is imported as `#opener`: `imports` in `package.json` gives a Server Component (`react-server`) a file without them.
- **Solid:** the JSX, with the types removed, and declarations. Solid compiles JSX differently for the server, for the browser and for hydration, so the app's build has to do it. The `solid` export condition is what tells Solid's Vite plugin to. This is what Solid's own guide for libraries asks for. There is no precompiled fallback for a tool that does not know the condition (open question 23).
- **Astro:** the `.astro` files as written. The one helper in TypeScript is compiled, so that nothing has to strip types from a file inside `node_modules`.
- `sideEffects` keeps the CSS imports. Without it a bundler drops them and the single import breaks.
- `dist/inert-ui.css` is the whole library in one file, for the `<link>` path.

What an app has to do, found by the apps in `tests/apps`:

| Toolchain | Setup beyond the import line |
|---|---|
| Next.js 16 | None. |
| Astro 7 | None. |
| Solid 2, start mode | None, as long as `inert-ui` is in the app's own `package.json`: that is how the plugin finds it. |
| Vite with React, server rendering written by hand | None. See below. |

**Node and the stylesheets.** A server-rendered Vite app leaves its dependencies outside the server bundle, so Node loads them itself, and Node cannot import a stylesheet. The first version of the package needed `ssr: { noExternal: ["inert-ui"] }` in the app for that reason. Now the React build, and the Vue one, import their stylesheets as `#css/button.css`, and the `imports` field in `package.json` resolves that twice: to `dist/css/button.css` by default, which is what every bundler takes, and to an empty module under the `node-addons` condition, which only Node itself sets. Nothing else changes: there is one copy of each component. A test loads the package in plain Node, and `tests/apps/react` and `tests/apps/vue` build with no setting for it. Solid, Astro and Svelte are always compiled by the app, so their files import the stylesheets by path.

A tool that copies only the files a server imports needs one thing more. Nitro, which builds a Nuxt server, traces imports the way a bundler reads them: `#css/button.css` led it to the stylesheet, and the empty module was never copied, so Node asked for a file that was not there. The Vue entry therefore imports `../no-css.js` by name. A tracer follows that line. A bundler drops it, because the package lists what has side effects and the file is not on the list. Found on 1 Jan 2027 with a Nuxt 4.7 app, built and run by hand. The React entry has no such line: React was not tried on a server built this way.

Where Node loads the components, the page gets its styles from the browser's build of the same components, as before. A page that is rendered on the server and never loaded in the browser's bundle needs the stylesheet linked: `inert-ui` or `inert-ui/css/…`.

## Scripts

| Script | Does |
|---|---|
| `pnpm dev` | Serves `html/` fixtures on port 4173 from the source CSS, with a light and dark switch and a token page. |
| `pnpm build` | Bundles the CSS into `dist/`, runs the generator and compiles the five targets. |
| `pnpm typecheck` | `tsc`, which also reads the Vue components, `tsc -p tests/solid`, `astro check` and `svelte-check`. |
| `pnpm lint` / `lint:fix` | Builds, then ESLint on the code and the stylesheets. |
| `pnpm lint:package` | Builds, then publint on the packed tarball. |
| `pnpm test` | Unit tests: the CSS rules, the build, and the contract tests for React, Solid, Astro, Svelte and Vue. |
| `pnpm test:browser` | Builds, then Playwright in all three engines, scripting off. Add `--project=chromium` for one. |
| `pnpm apps` | Packs the library into each app, checks the app's types, builds it. |
| `pnpm test:apps` | `pnpm apps`, then Playwright against the five apps. Add `--project=solid-chromium` for one. |
| `pnpm format` / `format:check` | Prettier. |
| `pnpm check` | Type check, lint, format check, unit tests. |
| `pnpm shots` | Light and dark screenshots of every fixture into `out/shots/<engine>/`. |

## Branches and commits

- Work on a branch and open a pull request. `CONTRIBUTING.md` says what happens to it.
- Commit subjects in the imperative, under 72 characters. The body says why.
