// The sidebar of the docs: its groups and their pages, in order. Starlight
// shows it, and llms.txt lists the same pages in the same order.
import { pages, slug } from "./pages.ts";

export interface Group {
  label: string;
  items: { label: string; slug: string }[];
}

const group = (name: "Components" | "Forms"): Group["items"] =>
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
      { label: "Frameworks", slug: "docs/frameworks" },
      { label: "Agents", slug: "docs/agents" },
    ],
  },
  {
    label: "Components",
    items: [{ label: "All components", slug: "docs/components" }, ...group("Components")],
  },
  { label: "Forms", items: group("Forms") },
  {
    label: "Recipes",
    items: [
      { label: "With htmx", slug: "docs/recipes" },
      { label: "Types for htmx and forms", slug: "docs/recipes/types" },
      { label: "A dialog filled as it opens", slug: "docs/recipes/lazy-dialog" },
      { label: "A form in a dialog", slug: "docs/recipes/form-in-dialog" },
      { label: "Closing a dialog", slug: "docs/recipes/closing-a-dialog" },
      { label: "A field checked on leaving", slug: "docs/recipes/inline-validation" },
      { label: "Dependent selects", slug: "docs/recipes/dependent-select" },
      { label: "Editing in place", slug: "docs/recipes/click-to-edit" },
      { label: "A live filter", slug: "docs/recipes/live-filter" },
      { label: "Pages of a table", slug: "docs/recipes/pagination" },
      { label: "An action for ticked rows", slug: "docs/recipes/bulk-action" },
      { label: "Removing a row", slug: "docs/recipes/removing-a-row" },
      { label: "Content that loads later", slug: "docs/recipes/lazy-loading" },
      { label: "A progress bar", slug: "docs/recipes/progress" },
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
