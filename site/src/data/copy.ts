// Every string of the frame and the home page that a person wrote, in one
// place. The rules they are written by are in site/README.md.
export const site = {
  name: "inert-ui",
  // Where the site is served from. No slash at its end.
  home: "https://inertui.dev",
  licence: "MIT",
  repository: "https://github.com/inert-ui/inert-ui",
  npm: "https://www.npmjs.com/package/inert-ui",
  kitchenSink: "https://github.com/inert-ui/inert-ui/tree/main/examples/kitchen-sink",
  // The htmx example, running. Its pages are rendered by a server, so it has an address of its own.
  htmx: "https://htmx.inertui.dev",
  // The server-driven example, running: a second app of that kind.
  sdui: "https://sdui.inertui.dev",
};

// The repository's link in the top bar of a narrow screen, where Star and npm are not shown.
export const github = { text: "GitHub", href: site.repository };

/** What the two links at the end of the top bar are called. Each shows a mark, so its name is said here. */
export const links = { github: "Star inert-ui on GitHub", npm: "inert-ui on npm" };

/** A link of the top bar, or a name that opens a list of links. */
export type NavItem =
  | { text: string; href: string }
  | { text: string; id: string; items: { text: string; href: string }[] };

export const nav: NavItem[] = [
  { text: "Docs", href: "/docs/installation/" },
  { text: "Components", href: "/docs/components/" },
  { text: "Recipes", href: "/docs/recipes/" },
  {
    text: "Kitchen sink",
    id: "kitchen-sinks",
    items: [
      { text: "htmx", href: site.htmx },
      { text: "Server-driven UI", href: site.sdui },
      { text: "Next.js", href: site.kitchenSink },
    ],
  },
];

// On a narrow screen the links of the top bar are behind one button, in a Drawer.
export const menu = {
  open: "Menu",
  title: "inert-ui",
  more: [
    { text: "GitHub", href: site.repository },
    { text: "npm", href: site.npm },
  ],
};

// The theme button's name: the colour scheme a press switches to.
export const theme = {
  toDark: "Switch to dark theme",
  toLight: "Switch to light theme",
};

export const hero = {
  headline: "An HTML and CSS UI library",
  // The end of the headline, in a quieter colour.
  tagline: "for server-rendered apps.",
  // The README's opening, so the two say the same thing.
  sentence:
    "A UI library rebuilt from first principles, with server and agentic context in mind. Dialogs, dropdowns, popovers and selects open, close and submit on modern HTML and the browser's API. No JS by default.",
  // What it is at its core, in one line under the buttons: the README's list, a few words each.
  points: [
    { label: "Server-first" },
    { label: "Opt-in JS", href: "/docs/commands/" },
    { label: "Adapts to your DESIGN.md", href: "/docs/styling/" },
    { label: "For humans and agents", href: "/docs/agents/" },
  ] as { label: string; href?: string }[],
  // The title of the table beside it.
  facts: "In short",
  install: "npm i inert-ui",
  start: { text: "Get started", href: "/docs/installation/" },
  docs: { text: "Docs", href: "/docs/" },
};

export const cards = [
  {
    label: "Installation",
    line: "One package - nothing to configure.",
    href: "/docs/installation/",
  },
  { label: "Docs", line: "The why, the 40 variables, every component.", href: "/docs/" },
  { label: "Components", line: "All of them on one page, working.", href: "/docs/components/" },
];

// Under the sheet of components: what the library is made of, a part at a time.
export const notes = [
  {
    label: "Styling",
    line: "Change a few variables and every component follows.",
    sentence:
      "The whole look comes from 40 CSS variables. The Ledger theme in the sheet above is one :root block that sets some of them, and nothing else.",
    code: `:root {
  --in-accent: oklch(0.55 0.17 150);
  --in-radius: 0;
  --in-font: "Inter", sans-serif;
}`,
    more: { text: "How styling works", href: "/docs/styling/" },
  },
  {
    label: "Motion",
    line: "Colour eases. What moves lands on a spring.",
    sentence:
      "Two kinds of change, set once for every component, with the numbers of Material 3 Expressive. A hover arrives in 150 ms and leaves in 375, a switch and a pressed button land on a spring, a dialog leaves faster than it came. It is all CSS, and one variable turns the movement off.",
    code: `:root {
  --in-duration: 150ms;
  --in-ease-spring: cubic-bezier(0.42, 1.67, 0.21, 0.9);
  --in-motion: 1;
}`,
    more: { text: "How motion works", href: "/docs/styling/#motion" },
  },
  {
    label: "JavaScript",
    line: "A server page and a client app use the same component.",
    sentence:
      "The browser holds the state. Pass a callback and your code hears it. Pass inOpen and your code sets it. Nothing is attached until you do.",
    code: `<Tabs onInValueChange={setView}>

<Popover inOpen={open} onInOpenChange={setOpen}>`,
    more: { text: "State and callbacks", href: "/docs/state/" },
  },
];

export const footer = {
  owner: { text: "Vlad Shulha", href: "https://vladshulha.com" },
  contribute: { text: "Contribute on GitHub", href: site.repository },
};

// What a search engine and a link preview read: a page's title and
// description in its head (src/head.ts). They use the words people search
// with, taken from keyword data in December 2026: "UI component library",
// "HTML", "CSS", and a framework's name. "Without client-side JavaScript" says
// what sets the library apart.
export const search = {
  /** The home page's title. */
  title: "inert-ui: an HTML and CSS UI component library",
  /** The home page's description, and the one a page without its own gets. */
  description:
    "An HTML and CSS UI component library for server-rendered apps. Dialogs, tabs, toasts and selects work without client-side JavaScript in React, Next.js, Astro, Svelte, Solid and htmx.",
  /** A component page's title. `frameworks` is "React, Solid, Astro and Svelte". */
  component: (name: string, frameworks: string): string =>
    `${name} UI component in HTML and CSS, for ${frameworks}`,
  /** The end of every component page's description. `where` also names plain HTML. */
  everyComponent: (where: string): string => `Works without client-side JavaScript in ${where}.`,
  plain: "plain HTML",
  /** The picture a link to the site is shown with: the hero, 1200 by 630. `pnpm og` makes it. */
  image: {
    path: "/og.png",
    width: 1200,
    height: 630,
    alt: "The top of inert-ui's home page: an HTML and CSS UI library for server-rendered apps.",
  },
  /** The pages above a page, as a trail of breadcrumbs shows them. */
  trail: {
    docs: "Docs",
    "docs/components": "Components",
    "docs/compare": "Comparison",
    "docs/guides": "Guides",
    "docs/recipes": "htmx recipes",
  } as Record<string, string>,
  /** What the library is written in. */
  languages: ["TypeScript", "CSS", "HTML"],
  licence: "https://spdx.org/licenses/MIT",
};

export const faq = [
  {
    summary: "Does it work in a server component?",
    content: "Yes. If a component is in the library, it's server-safe by default.",
    open: true,
  },
  {
    summary: "Do I need Tailwind?",
    content: "No. It ships its own styles, and 40 CSS variables change them.",
  },
  {
    summary: "What if I need JS?",
    content:
      "It's opt-in and built in. Add a callback and your code hears the value. Pass inOpen and your code opens the dialog.",
  },
];

// The top and the end of llms.txt: what a model should know before it follows
// a link, and where the rest is. The pages between come from the sidebar.
export const llms = {
  title: site.name,
  summary:
    "An HTML and CSS UI component library for server-rendered apps. Dialogs, tabs, toasts, menus and selects run on modern HTML without client-side JavaScript and stay server components, and 40 CSS variables set the look.",
  notes: [
    "It has components for React, Solid, Astro and Svelte. As plain HTML and one stylesheet it also works in a web component and with htmx.",
    "A prop that starts with `in` is the library's own. Every other prop is a native HTML attribute and keeps its meaning.",
    "No component holds state. A form submits the value, or a callback such as `onInValueChange` reads it in the browser. `inOpen` opens a dialog or a popover from code.",
    'What HTML cannot do yet, such as copying to the clipboard, is a command on a button (`command="--in-copy"`), answered by the optional `inert-ui/commands`.',
    "Install it with `npm install inert-ui`. The skills for coding agents come with `npx -y skills add inert-ui/inert-ui`.",
  ],
  full: {
    label: "Full text",
    items: [
      {
        label: "llms-full.txt",
        path: "/llms-full.txt",
        line: "Every page of the docs in one file.",
      },
      {
        label: "llms-small.txt",
        path: "/llms-small.txt",
        line: "The same pages, shortened: no notes, no tips and less white space.",
      },
    ],
  },
  optional: [
    {
      label: "Repository",
      href: site.repository,
      line: "The source, the issues and the changelog.",
    },
    {
      label: "Kitchen sink",
      href: site.kitchenSink,
      line: "A Next.js app that uses every component, with no client component.",
    },
    {
      label: "htmx example",
      href: site.htmx,
      line: "A live app that runs the twelve htmx recipes.",
    },
    {
      label: "Server-driven UI example",
      href: site.sdui,
      line: "A live app whose screens the server describes as JSON and prints with these components. `/screen.json` there is one description.",
    },
    { label: "npm", href: site.npm, line: "The package." },
  ],
};
