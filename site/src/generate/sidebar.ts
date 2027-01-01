// The sidebar of the docs: its groups and their pages, in order. Starlight
// shows it, and llms.txt lists the same pages in the same order.
import { pages, slug } from "./pages.ts";

export interface Group {
  label: string;
  items: { label: string; slug: string }[];
}

const group = (name: "Components" | "Forms" | "Layout"): Group["items"] =>
  pages
    .filter((page) => page.group === name)
    .map((page) => ({ label: page.title, slug: slug(page) }));

export const sidebar: Group[] = [
  {
    label: "Getting started",
    items: [
      { label: "Introduction", slug: "docs" },
      { label: "Installation", slug: "docs/installation" },
      { label: "Styling", slug: "docs/styling" },
      { label: "State and callbacks", slug: "docs/state" },
      { label: "Commands", slug: "docs/commands" },
      { label: "Agents", slug: "docs/agents" },
      { label: "Comparison", slug: "docs/compare" },
      { label: "inert-ui and shadcn/ui", slug: "docs/compare/shadcn" },
      { label: "inert-ui and daisyUI", slug: "docs/compare/daisyui" },
      { label: "FAQ", slug: "docs/faq" },
    ],
  },
  {
    label: "Frameworks",
    items: [
      { label: "Overview", slug: "docs/frameworks" },
      { label: "React and Next.js", slug: "docs/react" },
      { label: "Solid", slug: "docs/solid" },
      { label: "Astro", slug: "docs/astro" },
      { label: "Svelte", slug: "docs/svelte" },
      { label: "Vue and Nuxt", slug: "docs/vue" },
      { label: "Web components", slug: "docs/web-components" },
      { label: "Plain HTML", slug: "docs/html" },
      { label: "Server-driven UI", slug: "docs/server-driven-ui" },
    ],
  },
  {
    label: "Guides",
    items: [
      { label: "All guides", slug: "docs/guides" },
      { label: "A bottom sheet", slug: "docs/guides/bottom-sheet" },
    ],
  },
  {
    label: "Components",
    items: [{ label: "All components", slug: "docs/components" }, ...group("Components")],
  },
  { label: "Forms", items: group("Forms") },
  { label: "Layout", items: group("Layout") },
  {
    label: "htmx recipes",
    items: [
      { label: "Overview", slug: "docs/recipes" },
      { label: "Types for htmx and forms", slug: "docs/recipes/types" },
      { label: "Modal dialog", slug: "docs/recipes/lazy-dialog" },
      { label: "Modal form", slug: "docs/recipes/form-in-dialog" },
      { label: "Closing a modal", slug: "docs/recipes/closing-a-dialog" },
      { label: "Inline validation", slug: "docs/recipes/inline-validation" },
      { label: "Cascading selects", slug: "docs/recipes/dependent-select" },
      { label: "Click to edit", slug: "docs/recipes/click-to-edit" },
      { label: "Active search", slug: "docs/recipes/live-filter" },
      { label: "Pagination", slug: "docs/recipes/pagination" },
      { label: "Bulk update", slug: "docs/recipes/bulk-action" },
      { label: "Delete a row", slug: "docs/recipes/removing-a-row" },
      { label: "Lazy loading", slug: "docs/recipes/lazy-loading" },
      { label: "Progress bar", slug: "docs/recipes/progress" },
    ],
  },
  {
    label: "Reference",
    items: [
      { label: "Cheatsheet", slug: "docs/cheatsheet" },
      { label: "Browser support", slug: "docs/browser-support" },
      { label: "Kitchen sink", slug: "docs/kitchen-sink" },
    ],
  },
];
