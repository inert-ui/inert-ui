import { component } from "./describe.ts";
import * as standards from "./standards.ts";

// Components that only show something: nothing opens, closes or submits.
export default [
  component({
    name: "Alert",
    standards: standards.alert,
    kind: "native",
    summary:
      'A callout: a box for something the reader should not miss. Give it `inTitle` and write the rest inside. It takes no role by itself: add `role="alert"` when it appears because of something the user just did.',
    element: "div",
    class: "in-alert",
    css: "alert.css",
    variants: {
      inVariant: {
        values: ["info", "danger", "success", "warning"],
        doc: "The tone of the callout: `info`, `danger`, `success` or `warning`. It draws a small mark and tints the box. Defaults to a plain bordered box.",
      },
    },
    head: {
      element: "strong",
      class: "in-alert-title",
      parts: { inTitle: { doc: "The title of the callout, in bold above the rest." } },
    },
  }),
  component({
    name: "Card",
    standards: standards.card,
    kind: "native",
    summary:
      "A surface that groups what belongs together. Give it `inTitle`, and `inDescription` if wanted, and it prints its header; a `<footer>` inside puts its buttons at the end. A link or a button inside it marked `data-stretch` is pressed over the whole card.",
    element: "div",
    class: "in-card",
    css: "card.css",
    head: {
      element: "header",
      class: "in-card-header",
      parts: {
        inTitle: { element: "h3", doc: "The heading of the card." },
        inDescription: { element: "p", doc: "A line under the heading, in muted text." },
      },
    },
  }),
  component({
    name: "Empty",
    standards: standards.empty,
    kind: "native",
    summary:
      "What a list shows when there is nothing in it: a title, a line under it, and what to do next. Write the buttons inside.",
    element: "div",
    class: "in-empty",
    css: "empty.css",
    head: {
      element: "div",
      class: "in-empty-header",
      parts: {
        inTitle: { element: "h3", doc: 'What is missing, such as "No projects yet".' },
        inDescription: {
          element: "p",
          doc: "A line under the title that says what to do about it.",
        },
      },
    },
  }),
  component({
    name: "Item",
    standards: standards.item,
    kind: "native",
    summary:
      "One row of a list: a title and a line under it at the start, and whatever you write inside, such as a Button, at the end. Several in a row are divided by a line. A switch, a link or a button inside it marked `data-stretch` is pressed over the whole row.",
    element: "div",
    class: "in-item",
    css: "item.css",
    head: {
      element: "div",
      class: "in-item-content",
      parts: {
        inTitle: { element: "strong", doc: "What the row is." },
        inDescription: { element: "span", doc: "A line under the title, in muted text." },
      },
    },
  }),
  component({
    name: "Avatar",
    standards: standards.avatar,
    kind: "native",
    summary:
      "A person, as a round picture or their initials. Put an `<img>` inside, or two letters.",
    element: "span",
    class: "in-avatar",
    css: "avatar.css",
    variants: {
      inSize: {
        values: ["sm", "lg"],
        doc: "The size: `sm` or `lg`. Defaults to the height of a Button.",
      },
    },
  }),
  component({
    name: "Kbd",
    standards: standards.kbd,
    kind: "native",
    summary: "A key to press, such as Esc or Ctrl.",
    element: "kbd",
    class: "in-kbd",
    css: "kbd.css",
  }),
  component({
    name: "Progress",
    standards: standards.progress,
    kind: "native",
    summary:
      "How far along something is. The native progress bar: `value` and `max` are its own, and without `value` it shows that work is going on. Name it with `inLabel`, or with `aria-label` where no words are shown.",
    element: "progress",
    class: "in-progress",
    css: "progress.css",
    label: {
      prop: "inLabel",
      class: "in-progress-label",
      css: "progress.css",
      place: "before",
      doc: "The words over the bar, which also name it. With it the bar is printed inside a `<label>`, after the words; a `<span>` among them goes to the end of the line, for the amount.",
    },
  }),
  component({
    name: "Meter",
    standards: standards.meter,
    kind: "native",
    summary:
      "A known amount within a known range, such as storage used. The native meter: `value`, `min`, `max`, `low`, `high` and `optimum` are its own, and from them the browser works out whether the amount is good, fair or poor, and the bar takes that colour. Name it with `inLabel`, or with `aria-label` where no words are shown. For progress through a task, use Progress.",
    element: "meter",
    class: "in-meter",
    css: "meter.css",
    label: {
      prop: "inLabel",
      class: "in-meter-label",
      css: "meter.css",
      place: "before",
      doc: "The words over the meter, which also name it. With it the meter is printed inside a `<label>`, after the words; a `<span>` among them goes to the end of the line, for the amount.",
    },
  }),
  component({
    name: "ScrollArea",
    standards: standards.scrollArea,
    kind: "enhanced",
    summary:
      'A box that scrolls what is too long for it, with a thin scrollbar. Where the browser can tie an animation to scrolling, its top and bottom edges fade while there is more past them. Give it a height. Where it holds nothing that takes focus, give it `tabindex="0"`, `role="region"` and an `aria-label`, so the keyboard can scroll it.',
    element: "div",
    class: "in-scroll-area",
    css: "scroll-area.css",
  }),
  component({
    name: "Skeleton",
    standards: standards.skeleton,
    kind: "native",
    summary:
      "A grey shape that stands where content is still to come. Size it with your own CSS. It is hidden from screen readers.",
    element: "div",
    class: "in-skeleton",
    css: "skeleton.css",
    attrs: { "aria-hidden": "true" },
  }),
  component({
    name: "Spinner",
    standards: standards.spinner,
    kind: "native",
    summary:
      'A ring that turns while something loads. Screen readers hear "Loading"; change it with `aria-label`.',
    element: "span",
    class: "in-spinner",
    css: "spinner.css",
    attrs: { role: "status", "aria-label": "Loading" },
  }),
  component({
    name: "Pagination",
    standards: standards.pagination,
    kind: "native",
    summary:
      'Links from page to page. Write an `<a>` for each page and mark the one you are on with `aria-current="page"`; a `<span>` stands for pages left out. Give the first and last link `rel="prev"` and `rel="next"` and each draws its arrow; without `href` one of them is dimmed and keeps its place.',
    element: "nav",
    class: "in-pagination",
    css: "pagination.css",
    attrs: { "aria-label": "Pagination" },
    variants: {
      inSize: {
        values: ["sm", "lg"],
        doc: "The size of the links: `sm` or `lg`. Defaults to squares as tall as a Button.",
      },
    },
  }),
];
