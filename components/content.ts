import { component } from "./describe.ts";
import * as standards from "./standards.ts";

// Components that show content in a set shape: a number, a list of facts, a
// run of events, a run of steps, long text, a conversation, a row of slides.
export default [
  component({
    name: "Stat",
    standards: standards.stat,
    kind: "native",
    summary:
      "One number that matters, with what it counts over it. Write how it moved inside, with a StatChange, and an icon with a StatIcon. It has no box of its own: put it in a Card, and several in a Grid.",
    element: "div",
    class: "in-stat",
    css: "stat.css",
    head: {
      element: "div",
      class: "in-stat-header",
      parts: {
        inLabel: { element: "span", doc: 'What the number counts, such as "Subscribers".' },
        inValue: {
          element: "strong",
          doc: "The number itself, written as it should be read: `12,480`, `61%`.",
        },
      },
    },
  }),
  component({
    name: "StatIcon",
    kind: "native",
    summary:
      "An icon for what a Stat counts: put an `<svg>` inside. It sits beside the label and the number, on a tinted tile, and is hidden from a screen reader, which has the label.",
    element: "span",
    class: "in-stat-icon",
    css: "stat.css",
    attrs: { "aria-hidden": "true" },
    variants: {
      inVariant: {
        values: ["solid", "outline", "plain"],
        doc: "The tile under the icon: `solid` fills it with the icon's colour, `outline` draws its edge only, `plain` leaves the icon alone and larger. Defaults to a tint of the icon's colour. The colour is `--in-stat-icon-tone`.",
      },
      inPosition: {
        values: ["end", "top"],
        doc: "Where the icon is: `end` puts it at the far side, level with the label, `top` over the label. Defaults to before the label and the number.",
      },
    },
  }),
  component({
    name: "StatChange",
    kind: "native",
    summary:
      "How the number of a Stat moved, such as `4.2%`: an arrow and the amount, in the colour of the direction.",
    element: "span",
    class: "in-stat-change",
    css: "stat.css",
    variants: {
      inTrend: {
        values: ["up", "down"],
        doc: "The direction the number moved in: `up` draws an arrow up in the colour of success, `down` one down in the colour of danger. Where up is the bad news, swap the two with `--in-stat-up` and `--in-stat-down`.",
      },
    },
  }),
  component({
    name: "DescriptionList",
    standards: standards.descriptionList,
    kind: "native",
    summary:
      "Names and their values, side by side, the values lined up: the native `<dl>`. Write a `<dt>` and its `<dd>`, and wrap each pair in a `<div>` for a line between them.",
    element: "dl",
    class: "in-description-list",
    css: "description-list.css",
    variants: {
      inLayout: {
        values: ["stacked"],
        doc: "How a name and its value are laid out: `stacked` puts the name over the value, for a narrow place or long values. Defaults to side by side.",
      },
    },
  }),
  component({
    name: "Timeline",
    standards: standards.timeline,
    kind: "native",
    summary:
      "What happened, in order: an ordered list with a dot for each entry and a line that joins them. Fill it with TimelineItem.",
    element: "ol",
    class: "in-timeline",
    css: "timeline.css",
  }),
  component({
    name: "TimelineItem",
    kind: "native",
    summary:
      "One entry of a Timeline. Give it `inTitle`, and `inTime` if wanted, and write any more inside.",
    element: "li",
    class: "in-timeline-item",
    css: "timeline.css",
    variants: {
      inVariant: {
        values: ["accent", "success", "warning", "danger"],
        doc: "The colour of the entry's dot: `accent`, `success`, `warning` or `danger`. Defaults to grey.",
      },
    },
    head: {
      element: "div",
      class: "in-timeline-header",
      parts: {
        inTitle: { element: "strong", doc: "What happened." },
        inTime: {
          element: "span",
          doc: 'When it happened, as it should be read, such as "Today, 09:00". It sits at the end of the title\'s line.',
        },
      },
    },
  }),
  component({
    name: "Steps",
    standards: standards.steps,
    kind: "native",
    summary:
      'Where someone is in a task of a few steps: an ordered list, numbered by the stylesheet. Fill it with Step and give the one they are on `aria-current="step"`. The steps before that one are drawn as done.',
    element: "ol",
    class: "in-steps",
    css: "steps.css",
    variants: {
      inOrientation: {
        values: ["vertical"],
        doc: "The direction the steps run in: `vertical` puts each on a row of its own, with room for a line under its title. Defaults to side by side.",
      },
    },
  }),
  component({
    name: "Step",
    kind: "native",
    summary:
      'One step of a Steps. Give it `inTitle`. `aria-current="step"` marks the step someone is on.',
    element: "li",
    class: "in-steps-item",
    css: "steps.css",
    head: {
      element: "div",
      class: "in-steps-header",
      parts: {
        inTitle: { element: "strong", doc: 'The name of the step, such as "Payment".' },
        inDescription: {
          element: "span",
          doc: 'A line under the name, in muted text. It reads best with `inOrientation="vertical"`.',
        },
      },
    },
  }),
  component({
    name: "Prose",
    standards: standards.prose,
    kind: "native",
    summary:
      "Long text that is written, not laid out: an article, or what a Markdown file or an editor produced. It styles the plain elements inside it, from headings to tables, and leaves alone anything that has a class.",
    element: "div",
    class: "in-prose",
    css: "prose.css",
  }),
  component({
    name: "Carousel",
    standards: standards.carousel,
    kind: "native",
    summary:
      "Slides side by side that scroll sideways and stop on a slide. Each thing inside is a slide. A swipe, a wheel and the scrollbar move it, and the arrow keys once it has focus. Name it with `aria-label`.",
    element: "div",
    class: "in-carousel",
    css: "carousel.css",
    attrs: { role: "region", tabindex: "0" },
    variants: {
      inShow: {
        values: ["2", "3", "4", "auto"],
        doc: "How many slides are seen at once: `2`, `3` or `4`, or `auto` to leave each slide the width it has. Defaults to one.",
      },
    },
  }),
  component({
    name: "Chat",
    standards: standards.chat,
    kind: "native",
    summary:
      'A conversation: ChatBubbles one under another. Where new messages arrive while someone reads, give it `role="log"`, so a screen reader says them.',
    element: "div",
    class: "in-chat",
    css: "chat.css",
  }),
  component({
    name: "ChatBubble",
    kind: "native",
    summary:
      'One message of a Chat, as wide as what it says. The other person\'s is at the start of the line; `inSide="end"` is your own.',
    element: "div",
    class: "in-chat-bubble",
    css: "chat.css",
    variants: {
      inSide: {
        values: ["end"],
        doc: "The side of the conversation the message is on: `end` for the reader's own, in the accent colour. Defaults to the start, for everyone else's.",
      },
      inVariant: {
        values: ["typing"],
        doc: "The kind of bubble: `typing` draws three moving dots, for someone who is writing. Leave it empty and say who with `aria-label`.",
      },
    },
    head: {
      element: "div",
      class: "in-chat-header",
      parts: {
        inAuthor: { element: "strong", doc: "The name of whoever said it." },
        inTime: { element: "span", doc: 'When it was said, such as "10:42".' },
      },
    },
  }),
];
