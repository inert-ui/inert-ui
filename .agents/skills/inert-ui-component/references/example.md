# One component, file by file: Progress

Progress is the native `<progress>` with a class. It is generated, has no wiring and no props of its own, so it shows the least a component needs. Open each file as you read.

## 1. Markup: `html/display.html`

Progress shares a fixture with the other components that only show something.

```html
<section>
  <h2>Progress and Skeleton</h2>
  <div class="stack">
    <progress class="in-progress" value="40" max="100" aria-label="Uploading" id="progress"></progress>
    <div class="in-skeleton" aria-hidden="true" id="skeleton"></div>
  </div>
</section>
```

The `id` is there for the tests. The `aria-label` is there because a progress bar needs a name.

## 2. CSS: `css/progress.css`

```css
@layer inert.tokens, inert.base, inert.recipes, inert.components, inert.context, inert.debug;

@layer inert.components {
  :where(.in-progress) {
    display: block;
    inline-size: 100%;
    max-inline-size: var(--in-measure);
    block-size: calc(var(--in-space) * 2);
    overflow: hidden;
    border: 0;
    border-radius: var(--in-radius);
    background-color: var(--in-fill);
    appearance: none;
  }

  :where(.in-progress)::-webkit-progress-value {
    background-color: var(--in-accent);
  }

  :where(.in-progress)::-moz-progress-bar {
    background-color: var(--in-accent);
  }

  @media (forced-colors: active) {
    :where(.in-progress) {
      appearance: auto;
    }
  }
}
```

Every rule is in a layer, every selector is in `:where()`, every value is a token. In forced colours the browser draws its own bar. The file is listed in `css/index.css` and `css/shadow.css`.

## 3. Browser test: `tests/browser/display.spec.ts`

```ts
test("the progress bar is the native one, with its value", async ({ page }) => {
  const bar = page.getByRole("progressbar", { name: "Uploading" });
  await expect(bar).toHaveAttribute("value", "40");
  expect((await bar.boundingBox())?.height).toBe(8);
});
```

Found by role and name, so the test also proves the element is the native one.

## 4. Snippet: `snippets/progress.html`

```html
<progress class="in-progress" value="40" max="100" aria-label="Uploading"></progress>

<!-- Without a value: work is going on, and how much is left is not known. -->
<progress class="in-progress" aria-label="Loading"></progress>
```

## 5. Description: `components/display.ts`

```ts
component({
  name: "Progress",
  standards: standards.progress,
  kind: "native",
  summary:
    "How far along something is. The native progress bar: `value` and `max` are its own, and without `value` it shows that work is going on. Name it with `aria-label`.",
  element: "progress",
  class: "in-progress",
  css: "progress.css",
}),
```

No `variants`, no `callbacks`: `value` and `max` are native and pass through. Its standards, in `components/standards.ts`:

```ts
export const progress = [
  spec("form-elements.html", "the-progress-element", "the progress element"),
  element("progress"),
];
```

The description is exported from its file and listed in `components/index.ts`.

## 6. Contract test: `tests/unit/react.test.tsx`

```tsx
<Progress value={40} max={100} aria-label="Uploading" id="progress" />
```

Rendered on the server, it must appear in `html/display.html`. It only prints an element with a class, so a React test is enough.

## 7. Generate and check

```
pnpm generate       writes generated/<framework>/Progress.* and CHEATSHEET.md
pnpm check
pnpm test:browser
```

`generated/react/Progress.tsx`, `generated/solid/Progress.tsx`, `generated/astro/Progress.astro`, `generated/svelte/Progress.svelte` and `generated/vue/Progress.ts` now exist, and each framework's `index` exports it. Nothing was written for any of them.

## 8. Docs page

`site/src/generate/pages.ts`:

```ts
page("Components", "progress", "Progress", ["Progress"]),
```

`site/src/generate/states.ts`, because the element has a state worth a row in the States table:

```ts
progress: [["Without a value", ":indeterminate"]],
```

`site/src/written/components/progress.mdx` holds what a person writes: an opening line, a basic example, examples, accessibility notes.

````mdx
A progress bar. With `value` it shows how much is done. Without `value` it shows that work is going on and that the amount left is not known.

## Basic example

```example Progress
<Progress value={40} max={100} aria-label="Uploading" />
```
````

## 9. Kitchen sink: `examples/kitchen-sink/app/page.tsx`

```tsx
<Progress value={sent} max={20000} aria-label="Messages sent this month" />
```

with a line in `tests/apps/kitchen-sink.spec.ts` that finds it.

## What a bigger component adds

- **A variant:** `variants` in the description and a `[data-…]` rule per value in the CSS. Type tests with `@ts-expect-error` for a wrong value.
- **A callback:** `callbacks` in the description, and an app test, because a handler only runs in a browser.
- **Wiring** (`wires`, `parts`, `adopts`, `head`): contract tests in all five frameworks and app tests. Read frameworks.md first.
- **Markup that depends on a prop or on data:** written by hand, five files. Read frameworks.md first.
