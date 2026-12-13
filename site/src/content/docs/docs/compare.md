---
title: Comparison
description: "inert-ui next to shadcn/ui, Base UI, Radix, daisyUI, Basecoat, Oat UI and Pico CSS: how each is styled, whether it needs Tailwind, and how a dialog opens."
head:
  - tag: title
    content: inert-ui vs shadcn/ui, Radix, Base UI, daisyUI, Basecoat, Oat UI and Pico CSS | inert-ui
---

This page puts inert-ui next to seven libraries that people choose between, and says when each of the others is the better choice. The facts about the other libraries were checked against their documentation in December 2026.

Two of them have a page of their own: [shadcn/ui](/docs/compare/shadcn/) and [daisyUI](/docs/compare/daisyui/).

## At a glance

| Library | Styled with | Needs Tailwind | Use it in | A dialog opens with |
|---|---|---|---|---|
| inert-ui | 40 CSS variables | No | React, Solid, Astro, Svelte, plain HTML | HTML: `commandfor` on a button |
| shadcn/ui | Tailwind CSS | Yes | React | State in a client component |
| Base UI, Radix | Your own CSS | No | React | State in a client component |
| daisyUI | Tailwind CSS and themes | Yes | Any HTML | `showModal()` in script, a hidden checkbox or a link |
| Basecoat | Tailwind CSS, or its prebuilt stylesheet | Only to compile it | Any HTML | `showModal()` in an inline handler |
| Oat UI | CSS variables | No | Any HTML | HTML: `commandfor` on a button |
| Pico CSS | CSS variables | No | Any HTML | Left to you |

In a React Server Component, every inert-ui component works as it is. The interactive components of shadcn/ui, Base UI and Radix are client components. daisyUI, Basecoat, Oat UI and Pico CSS are stylesheets, so their class names and elements work anywhere. Basecoat and Oat UI also have a script, which their interactive components need.

## shadcn/ui

[shadcn/ui](https://ui.shadcn.com) gives you the source of each React component, styled with Tailwind CSS and built on Base UI or Radix. You own the code and change it freely. Its interactive components, such as Dialog, are client components.

Choose it when your app is React with Tailwind, when you want to own and edit the component source, or when you need components that depend on script, such as a command palette or a combobox that filters as you type. inert-ui has neither.

More: [inert-ui and shadcn/ui](/docs/compare/shadcn/).

## Base UI and Radix

[Base UI](https://base-ui.com) and [Radix](https://www.radix-ui.com) are unstyled React components. They handle focus, the keyboard and ARIA in script, and leave all of the CSS to you.

Choose one of them when you build your own design system in React and need full keyboard models, such as a menu that is moved through with the arrow keys. A Menu in inert-ui is a list of links and buttons in a popover. Tab moves through its items, and it takes no `menu` role.

## daisyUI

[daisyUI](https://daisyui.com) adds component class names, such as `btn` and `modal`, to Tailwind CSS. It is CSS, so it works in any HTML. Its modal is a `<dialog>` that is opened with `showModal()` in script, with a hidden checkbox, or with a link.

Choose it when you already use Tailwind and want class names and many ready-made themes. inert-ui does not use Tailwind. It has one default look and one example theme.

More: [inert-ui and daisyUI](/docs/compare/daisyui/).

## Basecoat

[Basecoat](https://basecoatui.com) brings the look of shadcn/ui to any HTML, without React. It is built with Tailwind CSS: its prebuilt stylesheet loads from a CDN with no Tailwind build, and its npm package needs Tailwind to compile. Most of its components are CSS only. The interactive ones, such as tabs, a select, a popover and a dropdown menu, need its script.

Choose it when you want the shadcn/ui look outside React and you work with Tailwind. In inert-ui, tabs, a select, a popover and a menu work without script, and the components are typed for four frameworks.

## Oat UI

[Oat UI](https://oat.ink) styles semantic HTML elements directly, with no classes, in about 10 kB of CSS and script. Its dialog opens with `commandfor`, as it does in inert-ui. Its tabs and its dropdown are custom elements and its toast is a call in script, so those three need its script.

Choose it for a small site or an internal tool, where plain semantic HTML should look good with no classes and almost no weight. inert-ui is larger. It has more components, typed components for four frameworks, and tabs and menus that work without script. Its styles apply to a class, so an element without one keeps the look your page gives it.

## Pico CSS

[Pico CSS](https://picocss.com) styles semantic HTML elements with very few classes, and has a version with none. It styles a `<dialog>` as a modal and leaves opening it to you.

Choose it for a small site or a prototype, where plain semantic HTML should look good with almost no changes to the markup. inert-ui has more components, typed components for four frameworks, and connects a button to the dialog it opens.

## When inert-ui fits

- Your app is mostly server-rendered: Next.js with Server Components, Astro, SvelteKit, or any server that prints HTML, with or without htmx.
- You want dialogs, menus, popovers and selects that work without client-side JavaScript.
- You want the same components and the same props in more than one framework.
- You want to match a design by setting CSS variables, not by restyling each component.

The Introduction says [when it is the wrong choice](/docs/#when-its-the-wrong-choice).
