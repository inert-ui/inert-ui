# inert-ui
An HTML-first interactive UI library for server-rendered apps.

[![ci](https://github.com/inert-ui/inert-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/inert-ui/inert-ui/actions/workflows/ci.yml)
![client JS: 0 kB](https://img.shields.io/badge/client_JS-0_kB-2ea44f)
![dependencies: 0](https://img.shields.io/badge/dependencies-0-2ea44f)
![tested with JavaScript off](https://img.shields.io/badge/tested-with_JavaScript_off-2ea44f)
![engines: Chromium, WebKit, Firefox](https://img.shields.io/badge/engines-Chromium_%C2%B7_WebKit_%C2%B7_Firefox-555)
![TypeScript: strict](https://img.shields.io/badge/TypeScript-strict-3178c6)

**inert-ui** rebuilds a UI library from first principles, with server and agentic context in mind. Requires no JS by default, dialogs, dropdowns, popovers and selects open, close and submit using modern HTML standards and browser API.

See all of it in one screen: the [kitchen sink](examples/kitchen-sink), a Next.js app with no client component.

### At its core:
* 🛡️ Server-first and safe: if it's in the library, it's interactive without leaving the server.
* ⚡ Opt-in JS behavior if you need more interactivity-built in.
* 🧩 Use with favourite framework (React, Astro, Svelte, Solid, Vue)
* 🎨 Adapts to your DESIGN.md with 40 css variables
* 🤖 Built with both humans and agents in mind.

**[Docs](https://inertui.dev/docs/)** · [Components](https://inertui.dev/docs/components/) · [Recipes for htmx](https://inertui.dev/docs/recipes/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/components-dark.png">
  <img alt="Buttons, a field with a slider, a dialog, a menu, a popover, a tooltip and a table, in the default look" src="docs/images/components-light.png">
</picture>

---

## At a glance

```
npm i inert-ui
```

```tsx
import { Button, Dialog } from "inert-ui/react";

// A Server Component.
export default function DeleteProject() {
  return (
    <Dialog inTrigger={<Button inVariant="danger">Delete project</Button>}>
      <h2>Delete this project?</h2>
      <p>This can't be undone.</p>
      <form method="dialog">
        <Button>Cancel</Button>
      </form>
    </Dialog>
  );
}
```

Modern HTML does the magic: it opens the modal, moves focus in, closes on Esc and hands focus back.

## Opt-in JS

```tsx
<Select name="plan" />                             // submits with the form
<Select name="plan" onInValueChange={setPlan} />   // or handle it in the browser
<Popover inOpen={open} onInOpenChange={setOpen} /> // or open it from your own state
```

Native HTML props keep their names. `in` is the prefix for the library's own. It reads a bit weird, but you never have to guess what's native.

One way to ask and one way to hear, on every component: [state and callbacks](https://inertui.dev/docs/state/). What HTML can't do yet, like copying to the clipboard, is a [command](https://inertui.dev/docs/commands/) on a button: `command="--in-copy"`.

## Your favourite framework

```tsx
import { Button, Dialog } from "inert-ui/react"; // or /solid, /astro, /svelte, /vue
```

No framework? One stylesheet, then plain HTML:

```html
<link rel="stylesheet" href="https://unpkg.com/inert-ui">

<button class="in-button" type="button" commandfor="hi" command="show-modal">Say hi</button>
<dialog class="in-dialog" id="hi" aria-label="Greeting">Hi!</dialog>
```

The same HTML works in a web component and with htmx. [Frameworks](https://inertui.dev/docs/frameworks/) has each of them.

## With htmx

```html
<button class="in-button" type="button" commandfor="user" command="show-modal"
        hx-get="/users/7" hx-target="#user-body">View</button>

<dialog class="in-dialog" id="user" aria-label="User">
  <div class="in-dialog-body" id="user-body">Loading…</div>
</dialog>
```

The browser opens the dialog, htmx fills it. No component changes for htmx: there's no state in script to lose, so `hx-*` goes straight on a component and the HTML a server sends back needs no script to start working.

[Twelve recipes](https://inertui.dev/docs/recipes/), typed down to the `hx-*` attributes, in the [htmx kitchen sink](https://htmx.inertui.dev/).

The same parts make [server-driven UI](https://inertui.dev/docs/server-driven-ui/): the server describes a screen as JSON and prints one component for each block. It runs at [sdui.inertui.dev](https://sdui.inertui.dev), from [`examples/sdui`](examples/sdui).

## Style it as you want

40 CSS variables that set the look; everything else is derived. Set them by hand, or let your agent map your `DESIGN.md` onto them.

Motion is part of it: one curve and two speeds. A hover arrives in 150 ms and leaves in 375.

```css
:root {
  --in-accent: #0b5fff;
  --in-radius: 0;
  --in-control: 2rem;
}
```

Same page, two themes. The second is [one `:root` block](themes/ledger.css).

![The same components in the default look and in the Ledger theme](docs/images/themes.gif)

## Humans and agents

Your agent will love it. Bring the skills in with one command:

```
npx -y skills add inert-ui/inert-ui
```

## When it's the wrong choice

A heavy client-side app, where the UX depends on `document`, `window` or `localStorage`. It's built for mostly server-rendered apps that rely on forms and web standards.

## More

* [Styling and the 40 variables](https://inertui.dev/docs/styling/)
* [State and callbacks](https://inertui.dev/docs/state/)
* [Cheatsheet](CHEATSHEET.md)
* [Icons](icons/README.md): 60 Material Symbols by Google, under the Apache License 2.0
* [Principles](docs/principles.md)
* [Roadmap](ROADMAP.md)
* [Contributing](CONTRIBUTING.md)
* [Working on inert-ui with an agent](AGENTS.md)
