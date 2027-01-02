// What the scout watches: the platform features the library stands on or
// waits for, by their id in the web-features data, with what docs/platform.md
// says about each today. The scout reports a row when the data disagrees.
//
// - supported: ships in current Chrome and Safari. A component may depend on it
//   once the floor in docs/platform.md has it. Until then it needs a fallback,
//   and the row says so.
// - enhancement: narrower than that. A component uses it only with a fallback.
// - watch: nothing uses it yet. It would allow a component or a promotion.
//
// When a report has been acted on, change the row here in the same pull
// request, or the next report says it again.

export type Standing = "supported" | "enhancement" | "watch";

export interface Watched {
  standing: Standing;
  /** The component it carries or would carry. */
  for: string;
}

export const WATCH: Readonly<Record<string, Watched>> = {
  dialog: { standing: "supported", for: "Dialog, Drawer, ConfirmDialog" },
  popover: { standing: "supported", for: "Popover, Menu, Tooltip, HoverCard, the multi-select" },
  "invoker-commands": { standing: "supported", for: "inTrigger on everything that opens" },
  "anchor-positioning": { standing: "supported", for: "Popover, Menu, Tooltip, HoverCard" },
  "details-name": { standing: "supported", for: "Accordion with inExclusive" },
  "details-content": { standing: "supported", for: "Details and Accordion" },
  "starting-style": { standing: "supported", for: "Entry transitions" },
  "field-sizing": { standing: "supported", for: "Textarea that grows" },
  "customizable-select": {
    standing: "supported",
    for: "Select, with the native select as fallback",
  },
  "light-dark": { standing: "supported", for: "The tokens" },
  "cascade-layers": { standing: "supported", for: "Every stylesheet" },
  "scroll-driven-animations": { standing: "supported", for: "Scroll shadows" },
  "dialog-closedby": { standing: "supported", for: "Dialog and Drawer closing on a click outside" },
  attr: {
    standing: "supported",
    for: "Any count in a Grid's data-cols. Below Safari 27.3 the six selectors and --in-grid-cols answer",
  },
  // In both browsers, and nothing uses them: each waits for the floor in
  // docs/platform.md, or for a fallback. See "What Safari 27.3 brought" there.
  "popover-hint": {
    standing: "supported",
    for: "Tooltip and HoverCard that leave an open menu alone, once the floor is Safari 27.3 and Firefox 153",
  },
  if: {
    standing: "supported",
    for: "Fewer attribute selectors for variants, once the floor is Safari 27.3: it has no fallback",
  },
  "sibling-count": {
    standing: "supported",
    for: "Nothing yet. Not the multi-select's counter: it counts every sibling, ticked or not",
  },

  overlay: { standing: "enhancement", for: "Exit transitions of Dialog and Popover" },
  "switch-control": { standing: "enhancement", for: "Switch" },
  "interest-invokers": { standing: "enhancement", for: "Tooltip and HoverCard on hover and focus" },
  "interpolate-size": { standing: "enhancement", for: "Details animating its height" },

  focusgroup: { standing: "watch", for: "Arrow keys in Menu; Tabs and a toolbar" },
  "scroll-buttons": { standing: "watch", for: "A Carousel's arrows" },
  "scroll-markers": { standing: "watch", for: "A Carousel's dots" },
  "reading-flow": { standing: "watch", for: "Reordered layouts that keep tab order" },
};

/**
 * What an existing component lives with: a limit of the platform that its docs
 * state as a trade-off. The scout looks for anything that lifts one, so that
 * the components already built get better, and not only new ones get built.
 *
 * `words` are looked for in the id and the name of every HTML and CSS feature
 * that shipped in Chrome or Safari. They are a net and not a filter: the scout
 * reads the specs and the proposals for every row here, whatever the data says.
 *
 * When a limit is lifted and the component is changed, take its row out in the
 * same pull request. When a component's docs gain a trade-off that the
 * platform could lift, add a row.
 */
export interface Limit {
  component: string;
  /** What it cannot do today, as its docs say it. */
  limit: string;
  words: readonly string[];
}

export const LIMITS: readonly Limit[] = [
  {
    component: "DatePicker",
    limit:
      "The calendar that opens is the browser's own. It cannot be styled, and it cannot be swapped for the library's Calendar without script.",
    words: ["date", "datetime", "appearance"],
  },
  {
    component: "Calendar",
    limit:
      "A month as a table with a radio for each day. Arrow keys move one day and not one week, it is announced as a table of radios and not a grid, and changing the month loads a page.",
    words: ["calendar", "date", "focusgroup"],
  },
  {
    component: "Select with inMultiple",
    limit:
      "A button, a popover and a checkbox for each option, because no browser styles a multiple select as a dropdown. The closed control shows a count and not the chosen labels, it is announced as a group of checkboxes, and the browser cannot require at least one.",
    words: ["select", "listbox", "selectedcontent", "multiple"],
  },
  {
    component: "Menu",
    limit:
      "A list of links and buttons in a popover. Tab moves through the items and the arrow keys do not, and it has no menu role.",
    words: ["menu", "menubar", "menuitem", "focusgroup"],
  },
  {
    component: "Checkbox, Radio, Switch, Slider, Progress",
    limit:
      "The native look is dropped with `appearance: none` and the library draws each one in CSS, with each engine's parts evened out by hand.",
    words: ["appearance", "checkbox", "radio", "range", "switch", "progress"],
  },
  {
    component: "Field",
    limit:
      "`inInvalid` is one message, whichever rule failed. When a submit is blocked the browser also shows its own message bubble, which cannot be styled or turned off without script.",
    words: ["validation", "validity", "invalid"],
  },
  {
    component: "Table",
    limit:
      "The Table does not sort or filter. The server does, through links and GET forms, and each change loads a page.",
    words: ["table", "sort"],
  },
];
