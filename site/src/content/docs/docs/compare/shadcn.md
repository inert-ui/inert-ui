---
title: inert-ui and shadcn/ui
description: "inert-ui next to shadcn/ui: CSS variables or Tailwind, Server Components or client components, a package or copied source, and when to choose each."
head:
  - tag: title
    content: A shadcn/ui alternative without Tailwind or client components | inert-ui
---

[shadcn/ui](https://ui.shadcn.com) gives you the source of React components to own and edit. inert-ui is a package of native HTML elements with a look. This page says where they differ and when each is the better choice. The facts about shadcn/ui were checked against its documentation in December 2026.

## At a glance

| | inert-ui | shadcn/ui |
|---|---|---|
| What you get | A package: `npm install inert-ui` | The source of each component, added to your project by its CLI |
| Who owns the code | The package | You: the code is in your repository |
| Styled with | 40 CSS variables | Tailwind CSS |
| Needs Tailwind | No | Yes |
| Use it in | React, Solid, Astro, Svelte, plain HTML | React |
| Built on | Native HTML elements | Base UI or Radix |
| In a React Server Component | Every component | The interactive ones are client components |
| A dialog opens with | HTML: `commandfor` on a button | State in a client component |

## When shadcn/ui is the better choice

- Your app is React with Tailwind CSS, and you want to own and edit the source of every component.
- You need components that depend on script, such as a command palette or a combobox that filters as you type. inert-ui has neither.
- You want to add components that other people publish for its CLI.

## When inert-ui fits

- Your pages should stay Server Components. A Dialog, a Menu, Tabs and a Select from `inert-ui/react` need no `"use client"`, because the browser holds their state.
- You do not use Tailwind. The look comes from 40 CSS variables, set in one `:root` block.
- You need the same components outside React: in Solid, Astro, Svelte, in plain HTML or with htmx.
- You want an update to be a new version of a package, not a change to your own copy.

## A dialog in a Server Component

```tsx
import { Button, Dialog } from "inert-ui/react";

export default function Page() {
  return (
    <Dialog inTrigger={<Button>Delete project</Button>} inTitle="Delete project?">
      <form method="dialog">
        <Button>Cancel</Button>
      </form>
    </Dialog>
  );
}
```

The Dialog prints a `<button commandfor>` and a `<dialog>`. The browser opens it, moves focus into it and closes it on Esc. [React and Next.js](/docs/react/) says when a file does need `"use client"`.

## Not using React

If you want the look of shadcn/ui without React and you work with Tailwind, [Basecoat](https://basecoatui.com) is built for that. The [Comparison](/docs/compare/#basecoat) puts it next to inert-ui.

## More

- [Comparison](/docs/compare/): Base UI, Radix, daisyUI, Basecoat, Oat UI and Pico CSS.
- [When inert-ui is the wrong choice](/docs/#when-its-the-wrong-choice).
