// The questions people ask before they try the library, each with a short
// answer. The FAQ page is written from them (src/generate), and so is the
// description of that page as data in its head (src/head.ts).
//
// An answer is Markdown. Its first sentence answers the question, and the rest
// says where to read more. Every claim can be checked in the repository.

export interface Question {
  question: string;
  answer: string;
}

export const page = {
  title: "Frequently asked questions",
  description:
    "Short answers about inert-ui: React Server Components, JavaScript, Tailwind, a CDN, frameworks, htmx, browsers, styling and accessibility.",
};

export const questions: Question[] = [
  {
    question: "What is inert-ui?",
    answer:
      "An HTML and CSS UI component library for server-rendered apps. A component is a native HTML element with a class and a look: a dialog is a `<dialog>`, a select is a `<select>`. The browser opens, closes and submits them, so they work without client-side JavaScript. See the [Introduction](/docs/).",
  },
  {
    question: "Does it work in a React Server Component?",
    answer:
      'Yes. Every component in `inert-ui/react` is a Server Component. A file needs `"use client"` only when it passes a callback, such as `onInValueChange`, or `inOpen` to a Dialog. See [React and Next.js](/docs/react/).',
  },
  {
    question: "Is it a React UI library?",
    answer:
      "Yes. `inert-ui/react` is a React component library for React 19 and Next.js, and every component in it is a Server Component. The same components exist for Solid, Astro, Svelte and Vue, and as plain HTML. See [React and Next.js](/docs/react/).",
  },
  {
    question: "Does it work with JavaScript turned off?",
    answer:
      "Yes. The library is tested with scripting turned off, in Chromium, WebKit and Firefox. Callbacks and `inOpen` are the only props that need JavaScript, and both are optional.",
  },
  {
    question: "What if I need JavaScript?",
    answer:
      "It is opt-in. Pass a callback such as `onInValueChange` and read the value in the browser. Without a callback, a form submits the value. In React, only the file that passes the callback becomes a client component.",
  },
  {
    question: "Do I need Tailwind?",
    answer:
      "No. The library ships its own styles as plain CSS and has no dependencies. 40 CSS variables change the look. See [Styling](/docs/styling/).",
  },
  {
    question: "Is it a CSS framework like Tailwind?",
    answer:
      "No. It is a component library: finished components, such as a dialog, tabs and a select, styled by one stylesheet. It has no utility classes. It takes the place of a component library built on Tailwind, such as daisyUI or shadcn/ui, and it can sit beside Tailwind on the same page. See the [Comparison](/docs/compare/).",
  },
  {
    question: "Which frameworks does it support?",
    answer:
      "React 19, Solid 2, Astro 7, Svelte 5.20 and Vue 3.5, and later versions of each. As plain HTML and one stylesheet it also works in web components and with htmx. There are no Angular components yet. See [Frameworks](/docs/frameworks/).",
  },
  {
    question: "Can I use it with htmx?",
    answer:
      "Yes. The components are plain HTML with no state of their own in script, so `hx-` attributes go on them like any other attribute. The [htmx recipes](/docs/recipes/) show twelve patterns, from a modal form to a table with active search, and they run live at [htmx.inertui.dev](https://htmx.inertui.dev).",
  },
  {
    question: "Which version of htmx does it support?",
    answer:
      "Any version: a component only passes `hx-` attributes to its element. The recipes, their types and the example app are written for htmx 4.0 and tested with it. On htmx 2 they need three changes. See [Which htmx](/docs/recipes/#which-htmx).",
  },
  {
    question: "Can I use it for server-driven UI?",
    answer:
      "Yes, on the web. The server describes a screen as data and prints one component for each block. A component is HTML with a class and holds no state in script, so what the server sends works as it arrives. [Server-driven UI](/docs/server-driven-ui/) shows how, and a live example runs at [sdui.inertui.dev](https://sdui.inertui.dev). The answer is HTML, so it does not draw screens in a native app.",
  },
  {
    question: "Can I use it without a framework or a build step?",
    answer:
      "Yes. Load one stylesheet from a CDN and write the HTML of each component. It needs no Node, no npm and no script. See [Plain HTML](/docs/html/).",
  },
  {
    question: "Does it have a bottom sheet?",
    answer:
      "Yes. On a screen narrower than 48rem (768 px) every Dialog and every Drawer opens as a bottom sheet: as wide as the screen, against its bottom edge, with its buttons stacked. It needs no script and no extra markup. Set `--in-mobile` on the root for another width. See [Drawer](/docs/components/drawer/).",
  },
  {
    question: "Which browsers does it support?",
    answer:
      "Chrome 135, Safari 26.2 and Firefox 147, and later versions. A newer feature is used as an enhancement: the component works without it and gains behaviour where the browser has it. See [Browser support](/docs/browser-support/).",
  },
  {
    question: "How do I match my own design?",
    answer:
      "Set the CSS variables. 40 of them set the look of every component, and everything else is derived. Set them by hand in one `:root` block, or let a coding agent map your `DESIGN.md` onto them. See [Styling](/docs/styling/).",
  },
  {
    question: "How is it different from shadcn/ui?",
    answer:
      "shadcn/ui copies React components into your project. They are styled with Tailwind CSS and built on Base UI or Radix, which keep their state in client-side JavaScript. inert-ui is a package of native HTML elements styled with CSS variables, with the same components in React, Solid, Astro, Svelte, Vue and plain HTML. See the [Comparison](/docs/compare/).",
  },
  {
    question: "Is it accessible?",
    answer:
      "The components are native elements, so focus, the keyboard and what a screen reader announces come from the browser. Every component page has a Keyboard and an Accessibility section, which state the known limits. The library does not claim conformance to a standard such as WCAG.",
  },
  {
    question: "When is it the wrong choice?",
    answer:
      "For a heavy client-side app, where the UX depends on `document`, `window` or `localStorage`. It also builds only what the browser can do without script, so it has no command palette and no combobox that filters as you type. See the [Comparison](/docs/compare/).",
  },
  {
    question: "Is it free?",
    answer:
      "Yes. It is MIT-licensed, and the source is on [GitHub](https://github.com/inert-ui/inert-ui).",
  },
];
