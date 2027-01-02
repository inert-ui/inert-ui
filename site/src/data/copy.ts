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
  headline: "Interactive UI primitives",
  // The end of the headline, in a quieter colour.
  tagline: "for server-rendered apps.",
  // The README's opening, said shorter.
  sentence:
    "HTML and CSS components, rebuilt from first principles. Dialogs, dropdowns, popovers and selects open, close and submit on modern HTML and the browser's API. No JS by default.",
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

// The working examples, a group at a time: a name, a line and a sentence over its tiles.
export const groups = {
  overlays: {
    label: "Overlays",
    // The README's line under its first example. The example here is another: it publishes, where the README's deletes.
    line: "Modern HTML does the magic.",
    sentence: "It opens the dialog, moves focus in, closes on Esc and hands focus back.",
    // The tile of the Dialog shows what is written for the first button beside it.
    file: "PublishProject.tsx",
    code: `import { Button, Dialog } from "inert-ui/react";

// A Server Component.
export default function PublishProject() {
  return (
    <Dialog inTrigger={<Button inVariant="primary">Publish project</Button>}>
      <h2>Publish this project?</h2>
      <p>Anyone with the link can see it.</p>
      <form method="dialog">
        <Button>Cancel</Button>
        <Button inVariant="primary">Publish</Button>
      </form>
    </Dialog>
  );
}`,
    // The toast a button of the page shows, with the opt-in script.
    toast: {
      show: "Send campaign",
      title: "Campaign sent",
      line: "Shown by a command, with the opt-in script.",
    },
  },
  forms: {
    label: "Forms",
    line: "Native inputs, styled.",
    sentence: "They submit with the form, and the browser validates them.",
  },
  data: {
    label: "Data",
    line: "Tables, tabs and status.",
    sentence: "Click a row to select it.",
  },
};

// Between the groups: what the library is made of, a part at a time.
export const notes = {
  styling: {
    label: "Styling",
    line: "Change a few variables and every component follows.",
    sentence:
      "The whole look comes from 40 CSS variables. The Ledger theme sets a few of them. Switch it on and every example on this page follows.",
    file: "theme.css",
    lang: "css",
    code: `:root {
  --in-accent: oklch(0.55 0.17 150);
  --in-radius: 0;
  --in-font: "Inter", sans-serif;
}`,
    more: { text: "How styling works", href: "/docs/styling/" },
  },
  motion: {
    label: "Motion",
    line: "Colour eases. What moves lands on a spring.",
    sentence:
      "A hover arrives in 150 ms and leaves in 375. A switch and a pressed button land on a spring. It is all CSS, and one variable turns the movement off.",
    file: "theme.css",
    lang: "css",
    code: `:root {
  --in-duration: 150ms;
  --in-ease-spring: cubic-bezier(0.42, 1.67, 0.21, 0.9);
  --in-motion: 1;
}`,
    more: { text: "How motion works", href: "/docs/styling/#motion" },
  },
  javascript: {
    label: "JavaScript",
    line: "A server page and a client app use the same component.",
    sentence:
      "The browser holds the state. Pass a callback and your code hears it. Pass inOpen and your code sets it. Nothing is attached until you do.",
    file: "Settings.tsx",
    lang: "tsx",
    code: `<Tabs onInValueChange={setView}>

<Popover inOpen={open} onInOpenChange={setOpen}>`,
    more: { text: "State and callbacks", href: "/docs/state/" },
  },
};

/** A note of the home page. */
export type Note = (typeof notes)[keyof typeof notes];

// The theme switch in the note on styling, and the two curves in the note on motion.
export const themes = { label: "Theme", plain: "Default", ledger: "Ledger" };
export const curves = [
  { name: "--in-ease", line: "Colour" },
  { name: "--in-ease-spring", line: "Movement" },
];

// The last row of the home page: where the docs start.
export const cards = [
  {
    label: "Docs",
    line: "Installation",
    sentence: "The package, the skills for your agent, and your framework.",
    href: "/docs/installation/",
  },
  {
    label: "Docs",
    line: "Introduction",
    sentence: "What it is, the five ideas behind it and when it is the wrong choice.",
    href: "/docs/",
  },
  {
    label: "Docs",
    line: "Components",
    sentence: "Every component on one page, working.",
    href: "/docs/components/",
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
    "An HTML and CSS UI component library for server-rendered apps. Dialogs, tabs, toasts and selects work without client-side JavaScript in React, Next.js, Astro, Svelte, Solid, Vue and htmx.",
  /** A component page's title. `frameworks` is "React, Solid, Astro, Svelte and Vue". */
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
    alt: "The top of inert-ui's home page: interactive UI primitives for server-rendered apps.",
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
    "It has components for React, Solid, Astro, Svelte and Vue. As plain HTML and one stylesheet it also works in a web component and with htmx.",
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
