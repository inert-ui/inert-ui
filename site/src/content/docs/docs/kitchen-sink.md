---
title: Kitchen sink
description: A Next.js example app that uses every component in one screen, with no client component. The htmx example runs live at htmx.inertui.dev.
head:
  - tag: title
    content: Kitchen sink, a Next.js admin UI example with every component | inert-ui
---

The kitchen sink is an example app in the repository that uses every component in one screen: a list of subscribers that can be filtered, added to and removed from.

The screen is laid out as an app. It has a side with the pages and the plan, a bar across the top, the list in the middle, and a rail beside it with the next newsletter and the team. Every component has a job on it.

It is a Next.js app with one page. The page is a server component, the forms are server actions, and no file in the app has `"use client"`. The dialogs, the menu, the selects and the accordion work before any script loads.

There are two more example apps, and both run live. The htmx example is at [htmx.inertui.dev](https://htmx.inertui.dev) and is described in the [htmx recipes](/docs/recipes/). The server-driven example is at [sdui.inertui.dev](https://sdui.inertui.dev) and is described in [Server-driven UI](/docs/server-driven-ui/).

## Run it

From the root of the repository:

```
pnpm install
pnpm build
pnpm --filter @inert-ui/kitchen-sink dev
```

`pnpm build` builds the library, which the app imports as `inert-ui/react`.

## Source

The app is in [`examples/kitchen-sink`](https://github.com/inert-ui/inert-ui/tree/main/examples/kitchen-sink).

| File | Contents |
|---|---|
| `app/page.tsx` | The screen. One import line brings the components and their styles. |
| `app/add-form.tsx` | A form validated by the browser and by the server, with one `Field` for each control. |
| `app/actions.ts` | The server actions. |
| `app/page.css` | The app's own layout, written with the library's variables. No component is restyled. |

## What it shows

| Part of the screen | Components |
|---|---|
| Side | Card with a Progress, for the plan |
| Bar at the top | Breadcrumb with collapsed pages in a menu, Popover with a Calendar, Popover, Drawer with Items and Kbd |
| Title of the page | Menu, Dialog with a form and a blurred backdrop, ConfirmDialog |
| Under the title | Alert |
| Add form | Field, Input, Textarea, Radio in a Fieldset, Checkbox |
| Filters | Input, Select, Multi-select, DatePicker, Slider, Switch |
| List | Table in a TableScroll, Checkbox, HoverCard, Badge, Tooltip, Empty |
| Questions | Accordion |
| Next newsletter, in the rail | Calendar in a form |
| Team, in the rail | Item, Avatar, Badge, Spinner, Skeleton, Pagination |
