# Kitchen sink

Every inert-ui component in one screen: a list of subscribers you can filter, add to and remove from.

It's laid out as an app, not as a list of components: a side with the pages and the plan, a bar across the top, the list in the middle, and a rail with the next newsletter and the team. Every component has a job.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/kitchen-sink-dark.png">
  <img alt="The kitchen sink: a side with the pages and the plan, a table of subscribers under its filters, and a rail with a calendar and the team" src="../../docs/images/kitchen-sink-light.png">
</picture>

It is a Next.js app with one page. The page is a Server Component, the forms are server actions, and there is no `"use client"` anywhere in it. The dialogs, the menu, both selects (one value, and several) and the questions work before any script loads, and keep working if none does.

## Run it

From the root of the repository:

```
pnpm install
pnpm build
pnpm --filter @inert-ui/kitchen-sink dev
```

`pnpm build` builds the library, which the app imports as `inert-ui/react`.

## Where to look

- `app/page.tsx`: the screen. One import line brings the components and their styles.
- `app/add-form.tsx`: a form checked twice, by the browser and by the server, with one `Field`.
- `app/actions.ts`: the server actions.
- `app/page.css`: the app's own layout, written with the library's variables. No component is restyled.

The list lives in the server's memory, so it starts again when the server does. "Start again" in the Options menu does the same.
