import { component } from "./describe.ts";
import * as standards from "./standards.ts";

// Components that are a group of radios or a checkbox, drawn as something else.
const picked = {
  onInValueChange: {
    event: "change",
    read: "value",
    from: "target",
    doc: "Called with the `value` of the one that was picked.",
  },
} as const;

export default [
  component({
    name: "Tabs",
    standards: standards.tabs,
    kind: "composed",
    summary:
      "Panels shown one at a time, picked from a row of tabs. Write a Tab, then its TabPanel, then the next Tab. The tabs are radios that share a `name`: arrow keys move between them and a form sends the one that is open. Announced as radio buttons, not as a tab list.",
    element: "div",
    class: "in-tabs",
    css: "tabs.css",
    callbacks: picked,
  }),
  component({
    name: "Tab",
    standards: standards.tabs,
    kind: "composed",
    summary:
      "One tab of a Tabs: a radio, drawn as a tab. Give every Tab in a Tabs the same `name`, and `defaultChecked` to the one that starts open. The TabPanel written after it is its panel.",
    element: "input",
    class: "in-tabs-radio",
    css: "tabs.css",
    attrs: { type: "radio" },
    label: {
      prop: "inLabel",
      class: "in-tabs-tab",
      css: "tabs.css",
      doc: 'The text of the tab. Without it only the radio is printed, to place in a `<label class="in-tabs-tab">` of your own with an icon or a count.',
    },
  }),
  component({
    name: "TabPanel",
    kind: "composed",
    summary: "What a Tab shows. Written straight after its Tab.",
    element: "div",
    class: "in-tabs-panel",
    css: "tabs.css",
  }),
  component({
    name: "Segmented",
    standards: standards.segmented,
    kind: "composed",
    summary:
      "One choice of a few, side by side, with a thumb that slides to the one picked. A radio group: fill it with Segments that share a `name`, and name it with `aria-label`. As tall as a Button.",
    element: "div",
    class: "in-segmented",
    css: "segmented.css",
    attrs: { role: "radiogroup" },
    variants: {
      inSize: {
        values: ["sm", "lg"],
        doc: "The height and text size of the control: `sm` or `lg`. Defaults to the height of a Button.",
      },
    },
    callbacks: picked,
  }),
  component({
    name: "Segment",
    standards: standards.segmented,
    kind: "composed",
    summary:
      "One option of a Segmented: a radio, drawn as a segment. Give every Segment in a Segmented the same `name`.",
    element: "input",
    class: "in-segmented-radio",
    css: "segmented.css",
    attrs: { type: "radio" },
    label: {
      prop: "inLabel",
      class: "in-segmented-option",
      css: "segmented.css",
      doc: 'The text of the option. Without it only the radio is printed, to place in a `<label class="in-segmented-option">` of your own.',
    },
  }),
  component({
    name: "Toggle",
    standards: standards.toggle,
    kind: "composed",
    summary:
      "A button that stays pressed: bold, pinned, muted. A checkbox drawn as a button, so the browser keeps whether it is on and a form sends it. Put several in a ButtonGroup to join them.",
    element: "input",
    class: "in-toggle-input",
    css: "toggle.css",
    attrs: { type: "checkbox" },
    variants: {
      inSize: {
        values: ["sm", "lg"],
        doc: "The height and text size of the toggle: `sm` or `lg`. Defaults to the height of a Button.",
      },
    },
    label: {
      prop: "inLabel",
      class: "in-toggle",
      css: "toggle.css",
      doc: 'The text on the toggle. Without it only the checkbox is printed, to place in a `<label class="in-toggle">` of your own with an icon.',
    },
    callbacks: {
      onInCheckedChange: {
        event: "change",
        read: "checked",
        doc: "Called with `true` when the toggle is pressed in and `false` when it is let out.",
      },
    },
  }),
];
