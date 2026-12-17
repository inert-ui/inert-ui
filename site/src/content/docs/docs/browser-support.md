---
title: Browser support
description: What is tested, and what each component needs from the browser.
---

The library is tested in Chromium, WebKit and Firefox on every change, with scripting turned off.

## Minimum versions

Chrome 135, Safari 26.2 and Firefox 147. These are the first versions in which a button can open a modal dialog without script (`command` and `commandfor`) and a popover can be anchored to its button.

## How features are chosen

A component uses only features that current Chrome and Safari both support. A newer feature is used as an enhancement: the component works without it and gains behaviour in browsers that have it.

## Required features

The second column is what the feature replaces.

| Feature | Replaces | Chrome | Safari | Firefox |
|---|---|---|---|---|
| `<dialog>`, `::backdrop` | A modal, a focus trap, Esc | Yes | Yes | Yes |
| `popover` | Panels on top, closing on a click outside | Yes | Yes | Yes |
| `command`, `commandfor` | Click handlers that open and close | 135 | 26.2 | 144 |
| CSS anchor positioning | Floating UI, Popper | 125 | 26 | 147 |
| `<details name>` | An accordion with one open | Yes | Yes | Yes |
| `@starting-style` | An animation on entry | Yes | Yes | Yes |
| `field-sizing: content` | A textarea that grows | Yes | Yes | 152 |
| `appearance: base-select` | A custom select | 135 | 27 | Behind a preference |

## Enhancements

Optional features, and what a component does in a browser without them.

| Feature | What it adds | Chrome | Safari | Firefox | Without it |
|---|---|---|---|---|---|
| `<dialog closedby>` | A click outside closes a dialog | 134 | 27.3 | 141 | Esc and the buttons close it. |
| `interestfor` | A Tooltip or Hover card opens on hover and focus | 142 | No | No | A Tooltip opens on a click. A Hover card stays hidden. |
| `overlay` transitions | An animation on exit | 117 | No | No | It closes at once. |
| `interpolate-size` | Details animates its height | 129 | No | No | It opens at once. |
| `<input type="checkbox" switch>` | The browser's own switch | No | 17.4 | No | A checkbox drawn as a switch, with `role="switch"`. |

In a browser without `appearance: base-select`, a Select is the native select.

The Safari version of `<dialog closedby>` is from MDN's compatibility data, read on 17 Dec 2026. It has not been tried in Safari.
