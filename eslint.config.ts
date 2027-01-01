// One linter for the code and the stylesheets. Formatting is Prettier's job
// and none of it is checked here.
import css from "@eslint/css";
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

const code = ["**/*.{ts,tsx,mts,js,mjs}"];

// The support rule (docs/platform.md): a stylesheet may rely on what is
// Baseline, newly or widely. Anything narrower is an enhancement, which means
// the component works without it, and it has to be named here. Adding a line
// is a decision: record it in docs/platform.md too.
const enhancements = {
  allowProperties: [
    "interpolate-size", // Details animates its height in Chromium; opens at once elsewhere.
    "user-select", // Double-clicking a button selects its text where this is missing.
    "overscroll-behavior", // Scroll chaining out of a dialog or a table, where missing.
    "overscroll-behavior-inline",
    "resize", // A textarea cannot be dragged taller on iOS.
    "forced-color-adjust", // Marks keep their own colours in forced colours.
    "animation-range", // The edges of a ScrollArea do not fade where this is missing.
    "overflow-clip-margin", // A segment's own thumb loses its shadow at the sides, in Firefox.
  ],
  // The styled select. Without these the browser shows its native select.
  allowSelectors: ["picker", "picker-icon", "checkmark"],
};

// What rule 7 in AGENTS.md keeps out of a component, by framework.
const STATE = {
  react: [
    "useState",
    "useReducer",
    "useRef",
    "useEffect",
    "useLayoutEffect",
    "useInsertionEffect",
    "useSyncExternalStore",
    "useContext",
    "createContext",
    "useTransition",
    "useOptimistic",
    "useActionState",
  ],
  "solid-js": [
    "createSignal",
    "createStore",
    "createEffect",
    "createOptimistic",
    "createOptimisticStore",
    "createProjection",
    "onSettled",
  ],
  vue: [
    "ref",
    "shallowRef",
    "customRef",
    "reactive",
    "shallowReactive",
    "computed",
    "watch",
    "watchEffect",
    "watchPostEffect",
    "watchSyncEffect",
    "effectScope",
    "onBeforeMount",
    "onMounted",
    "onBeforeUpdate",
    "onUpdated",
    "onBeforeUnmount",
    "onUnmounted",
    "provide",
    "inject",
    "useModel",
    "useTemplateRef",
  ],
};

/** The imports a component may not take from a framework, but for the ones named. */
const noState = (name: keyof typeof STATE, ...allowed: string[]) => ({
  name,
  importNames: STATE[name].filter((imported) => !allowed.includes(imported)),
  message: "A component holds no state. The browser owns it.",
});

export default defineConfig(
  globalIgnores([
    "**/dist/",
    "**/.next/",
    "**/next-env.d.ts",
    "out/",
    // Composed components, written by hand per framework. They are copied
    // into generated/ as they are, and linted there with their framework.
    "generator/composed/",
    // Re-exports of .astro files, which only Astro's own checker can read.
    "generated/astro/index.ts",
    "**/.astro/",
    // The same for .svelte files, which svelte-check reads. Its tests import them too.
    "generated/svelte/index.ts",
    "tests/svelte/",
    "**/.svelte-kit/",
    // The SvelteKit app's tsconfig extends one that SvelteKit writes when it
    // syncs, so it cannot be read on a fresh checkout. The app is checked by
    // svelte-check in `pnpm apps`, after the sync.
    "tests/apps/svelte/",
    "test-results/",
    "playwright-report/",
  ]),

  {
    files: code,
    extends: [js.configs.recommended, tseslint.configs.strictTypeChecked],
    languageOptions: {
      globals: globals.node,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      // A number in a template string is what it looks like.
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      // `() => send()` and `return send()` in a function that returns nothing
      // are the short way to say "do this and stop".
      "@typescript-eslint/no-confusing-void-expression": [
        "error",
        { ignoreArrowShorthand: true, ignoreVoidReturningFunctions: true },
      ],
    },
  },

  {
    // Rule 7 in AGENTS.md, enforced: a generated component holds no state, no
    // effects and no context. An id is not state, so `useId` is allowed.
    files: ["generated/**/*.{ts,tsx}", "generator/runtime/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [noState("react"), noState("solid-js"), noState("vue")] },
      ],
    },
  },

  {
    // The exception rule 7 names: `inOpen` needs an effect, and each framework
    // keeps it in one file. That file may import the effect, and nothing else
    // on the list.
    files: ["{generated/react,generator/runtime}/Opener.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [noState("react", "useEffect"), noState("solid-js"), noState("vue")] },
      ],
    },
  },
  {
    files: ["{generated/solid,generator/runtime}/follow.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [noState("react"), noState("solid-js", "createEffect"), noState("vue")] },
      ],
    },
  },
  {
    files: ["{generated/vue,generator/runtime}/vue-opener.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [noState("react"), noState("solid-js"), noState("vue", "watch", "onMounted")] },
      ],
    },
  },
  {
    // The one use of context in the Vue components, which rule 7 names: a
    // Select tells its Options what they are in. It passes attributes down and
    // holds no state.
    files: ["generated/vue/{Option,Select}.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [noState("react"), noState("solid-js"), noState("vue", "provide", "inject")] },
      ],
    },
  },

  {
    // Plain JavaScript belongs to no TypeScript project, so it is linted without types.
    files: ["**/*.{js,mjs}"],
    extends: [tseslint.configs.disableTypeChecked],
  },

  {
    // A server action has to be an async function, whether or not it awaits.
    files: ["examples/**/actions.ts"],
    rules: { "@typescript-eslint/require-await": "off" },
  },

  {
    // An augmentation has to repeat the type parameters of what it extends.
    files: ["**/*.d.ts"],
    rules: { "@typescript-eslint/no-unused-vars": "off" },
  },

  {
    files: ["css/**/*.css", "themes/**/*.css"],
    language: "css/css",
    plugins: { css },
    extends: ["css/recommended"],
    languageOptions: {
      customSyntax: (syntax: { properties: Record<string, string> }) => ({
        ...syntax,
        properties: {
          ...syntax.properties,
          appearance: "none | auto | <compat-auto> | <compat-special> | base-select",
        },
      }),
    },
    rules: {
      // Tokens are declared in tokens.css and read everywhere else.
      "css/no-invalid-properties": ["error", { allowUnknownVariables: true }],
      "css/prefer-logical-properties": "error",
      "css/relative-font-units": "error",
      "css/use-baseline": ["error", { available: "newly", ...enhancements }],
    },
  },
);
