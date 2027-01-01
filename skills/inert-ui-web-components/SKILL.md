---
name: inert-ui-web-components
description: Use when inert-ui is used inside a web component or any shadow root (a custom element, Lit, Stencil, a widget embedded in someone else's page). Covers adopting the stylesheet into a shadow root, where the 40 variables come from, theming from outside, and what a shadow root changes.
---

# inert-ui in a web component

Read the `inert-ui` skill first, and `inert-ui-html` for how the markup is written. There are no inert-ui components for web components: inside a shadow root you write the plain HTML from the cheatsheet ("Plain HTML"), and it behaves as it does on a page. The one thing a shadow root needs is the styles, because it does not see the page's stylesheets.

## The page loads inert-ui

Adopt the rules. The variables and any theme set on the page are inherited.

```ts
import { adopt } from "inert-ui/shadow";

class ProfilePanel extends HTMLElement {
  connectedCallback() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <button class="in-button" type="button" commandfor="edit" command="show-modal">Edit profile</button>
      <dialog class="in-dialog" id="edit" aria-labelledby="edit-title" closedby="any">
        <h2 id="edit-title">Edit profile</h2>
        <form method="dialog"><button class="in-button" type="submit">Close</button></form>
      </dialog>`;
    adopt(root);
  }
}
```

## The page does not

A widget dropped into someone else's page brings the variables too. They are set on the component's own element, and nothing reaches the page.

```ts
adopt(root, { tokens: true });
```

Theme it from outside by setting variables on the element: `<profile-panel style="--in-accent: #0b5fff">`, or in the page's CSS.

## Lit

```ts
import { LitElement, html } from "lit";
import { sheet, tokens } from "inert-ui/shadow";

class ProfilePanel extends LitElement {
  static styles = [tokens, sheet]; // or [sheet] when the page loads inert-ui

  render() {
    return html`<button class="in-button" type="button" data-variant="primary">Save</button>`;
  }
}
```

## Things that will catch you

- **Do not adopt the variables when the page sets them.** A variable set on the component's element beats the one it would inherit, so `{ tokens: true }` on a themed page shows the default colours.
- **Ids stay inside one shadow root.** `commandfor`, `for`, `aria-labelledby` and `interestfor` find their target only in the same root. Keep a trigger and its dialog together.
- **On a phone nothing turns unless the page loads inert-ui.** The width of a phone, `--in-mobile`, is compared on the page's root, and a shadow root cannot register the length that holds the answer. Alone in a shadow root a `Dialog` and a `Drawer` are no sheet, a `Table` stays a table and scrolls, and its column of actions is in its place.
- **A dialog in a shadow root does not stop the page behind from scrolling.** The rule that does it looks for an open dialog from the page, and cannot see into a shadow root.
- **In TypeScript, import the page's stylesheet by file name:** `import "inert-ui/min.css"`. A bare `import "inert-ui"` has no types.
- **On a server `sheet` and `tokens` are `undefined`.** For declarative shadow DOM, print `css` and `tokensCss` (text) in a `<style>` inside the template.
- **A light-DOM component needs none of this.** Without a shadow root the page's stylesheet applies as usual.
