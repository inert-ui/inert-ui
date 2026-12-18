// The standards the components' docs pages link to, written once. Every link
// is checked by `pnpm links`: the page answers and the part it points at exists.
import type { Standard } from "./describe.ts";

const HTML = "https://html.spec.whatwg.org/multipage/";
const MDN = "https://developer.mozilla.org/en-US/docs/Web/";
const APG = "https://www.w3.org/WAI/ARIA/apg/patterns/";

/** The HTML spec's section on an element or attribute. */
const spec = (page: string, anchor: string, title: string): Standard => ({
  url: `${HTML}${page}#${anchor}`,
  title: `HTML Standard: ${title}`,
  relation: "spec",
});

/** MDN's page on an element. */
const element = (name: string): Standard => ({
  url: `${MDN}HTML/Reference/Elements/${name}`,
  title: `MDN: <${name}>`,
  relation: "reference",
});

/** MDN's page on a global attribute. */
const attribute = (name: string): Standard => ({
  url: `${MDN}HTML/Reference/Global_attributes/${name}`,
  title: `MDN: the ${name} attribute`,
  relation: "reference",
});

/** A pattern of the ARIA Authoring Practices Guide. */
const follows = (path: string, title: string): Standard => ({
  url: `${APG}${path}`,
  title: `ARIA Authoring Practices: ${title}`,
  relation: "follows",
});

const differs = (path: string, title: string, why: string): Standard => ({
  url: `${APG}${path}`,
  title: `ARIA Authoring Practices: ${title}`,
  relation: "differs",
  why,
});

export const button = [
  spec("form-elements.html", "the-button-element", "the button element"),
  element("button"),
];

export const badge = [
  spec("text-level-semantics.html", "the-span-element", "the span element"),
  element("span"),
];

export const input = [
  spec("input.html", "the-input-element", "the input element"),
  element("input"),
];

export const textarea = [
  spec("form-elements.html", "the-textarea-element", "the textarea element"),
  element("textarea"),
];

export const select = [
  spec("form-elements.html", "the-select-element", "the select element"),
  element("select"),
  differs(
    "listbox/",
    "Listbox",
    "With inMultiple it is a group of checkboxes in a popover, not a listbox: a listbox needs script for its keys.",
  ),
];

export const option = [
  spec("form-elements.html", "the-option-element", "the option element"),
  element("option"),
];

export const field = [
  spec("forms.html", "the-label-element", "the label element"),
  element("label"),
];

export const checkbox = [
  spec("input.html", "checkbox-state-(type=checkbox)", "the checkbox state"),
  element("input/checkbox"),
];

export const radio = [
  spec("input.html", "radio-button-state-(type=radio)", "the radio button state"),
  element("input/radio"),
];

export const switches = [
  spec("input.html", "checkbox-state-(type=checkbox)", "the checkbox state"),
  element("input/checkbox"),
  follows("switch/", "Switch"),
];

export const choice = [
  spec("forms.html", "the-label-element", "the label element"),
  element("label"),
];

export const fieldset = [
  spec("form-elements.html", "the-fieldset-element", "the fieldset element"),
  element("fieldset"),
  follows("radio/", "Radio Group"),
];

export const dialog = [
  spec("interactive-elements.html", "the-dialog-element", "the dialog element"),
  element("dialog"),
  follows("dialog-modal/", "Dialog (Modal)"),
];

export const confirmDialog = [
  spec("interactive-elements.html", "the-dialog-element", "the dialog element"),
  element("dialog"),
  follows("alertdialog/", "Alert and Message Dialogs"),
];

export const popover = [
  spec("popover.html", "the-popover-attribute", "the popover attribute"),
  attribute("popover"),
];

export const menu = [
  spec("popover.html", "the-popover-attribute", "the popover attribute"),
  attribute("popover"),
  differs(
    "menu-button/",
    "Menu Button",
    "It is a popover of links and buttons reached with Tab, with no menu role: the browser gives a menu no arrow keys without script.",
  ),
];

export const menuItem = button;

export const menuLink = [
  spec("text-level-semantics.html", "the-a-element", "the a element"),
  element("a"),
];

export const separator = [
  spec("grouping-content.html", "the-hr-element", "the hr element"),
  element("hr"),
];

export const tooltip = [
  spec("popover.html", "the-popover-attribute", "the popover attribute"),
  attribute("popover"),
  differs(
    "tooltip/",
    "Tooltip",
    "It opens on a click, a tap or Enter as well as on hover and focus, so it works on touch and without interest invokers. The pattern itself is a work in progress.",
  ),
];

export const hoverCard = [
  spec("popover.html", "the-popover-attribute", "the popover attribute"),
  attribute("popover"),
];

export const slider = [
  spec("input.html", "range-state-(type=range)", "the range state of the input element"),
  {
    url: `${MDN}HTML/Reference/Elements/input/range`,
    title: 'MDN: <input type="range">',
    relation: "reference",
  },
] satisfies Standard[];

export const datePicker = [
  spec("input.html", "date-state-(type=date)", "the date state of the input element"),
  {
    url: `${MDN}HTML/Reference/Elements/input/date`,
    title: 'MDN: <input type="date">',
    relation: "reference",
  },
] satisfies Standard[];

export const details = [
  spec("interactive-elements.html", "the-details-element", "the details element"),
  element("details"),
  follows("disclosure/", "Disclosure (Show/Hide)"),
];

export const accordion = [
  spec("interactive-elements.html", "the-details-element", "the details element"),
  element("details"),
  differs(
    "accordion/",
    "Accordion",
    "It is a stack of native details elements, not buttons in headings with aria-expanded: the browser opens them, and one name makes them exclusive.",
  ),
];

export const table = [
  spec("tables.html", "the-table-element", "the table element"),
  element("table"),
  follows("table/", "Table"),
  follows("table/examples/sortable-table/", "Sortable Table Example"),
];

export const breadcrumb: Standard[] = [
  spec("sections.html", "the-nav-element", "the nav element"),
  element("nav"),
  {
    url: `${MDN}Accessibility/ARIA/Reference/Attributes/aria-current`,
    title: "MDN: aria-current",
    relation: "reference",
  },
  follows("breadcrumb/", "Breadcrumb"),
];

export const calendar = [
  spec("tables.html", "the-table-element", "the table element"),
  element("table"),
  element("input/radio"),
  differs(
    "dialog-modal/examples/datepicker-dialog/",
    "Date Picker Dialog Example",
    "It is a table of radios, not a grid: arrow keys move one day, not one week, and it claims no grid role that the browser cannot honour without script.",
  ),
];

const div = [spec("grouping-content.html", "the-div-element", "the div element"), element("div")];

export const alert = div;
export const card = div;
export const empty = div;
export const item = div;
export const skeleton = div;
export const avatar = badge;
export const spinner = badge;

export const kbd = [
  spec("text-level-semantics.html", "the-kbd-element", "the kbd element"),
  element("kbd"),
];

export const progress = [
  spec("form-elements.html", "the-progress-element", "the progress element"),
  element("progress"),
];

export const pagination = [
  spec("sections.html", "the-nav-element", "the nav element"),
  element("nav"),
];

export const tabs = [
  ...radio,
  differs(
    "tabs/",
    "Tabs",
    "Here the tabs are radio buttons. A tab list needs script to move focus with the arrow keys, and radios move it by themselves.",
  ),
];

export const segmented = [...radio, follows("radio/", "Radio Group")];

export const toggle = [
  ...checkbox,
  differs(
    "button/",
    "Button",
    "A toggle button needs script to keep `aria-pressed` in step. A checkbox keeps its own state, so the toggle is one and is announced as one.",
  ),
];

export const toast = [
  spec("interactive-elements.html", "the-dialog-element", "the dialog element"),
  element("dialog"),
  differs(
    "alert/",
    "Alert",
    'A toast is a dialog that is not modal, so that its button can close it with no script. Give the Toaster `role="status"` where toasts are added to a page that is already open, so they are read out.',
  ),
];

export const meter = [
  spec("form-elements.html", "the-meter-element", "the meter element"),
  element("meter"),
  follows("meter/", "Meter"),
];

export const group = div;
export const scrollArea = div;

/** A property of CSS, on MDN. */
const css = (name: string): Standard => ({
  url: `${MDN}CSS/Reference/Properties/${name}`,
  title: `MDN: ${name}`,
  relation: "reference",
});

const list = (name: "ol" | "ul" | "dl"): Standard[] => [
  spec("grouping-content.html", `the-${name}-element`, `the ${name} element`),
  element(name),
];

const nav: Standard[] = [
  spec("sections.html", "the-nav-element", "the nav element"),
  element("nav"),
];

const current: Standard = {
  url: `${MDN}Accessibility/ARIA/Reference/Attributes/aria-current`,
  title: "MDN: aria-current",
  relation: "reference",
};

export const grid: Standard[] = [...div, css("grid-template-columns")];
export const stack: Standard[] = [...div, css("gap")];
export const container = div;
export const aspectRatio: Standard[] = [...div, css("aspect-ratio")];
/** A span seen through a mask. */
export const icon: Standard[] = [...badge, css("mask-image")];
export const ambient: Standard[] = [...div, css("mask-image"), css("filter")];
export const halo: Standard[] = [...div, css("backdrop-filter")];
export const stat = div;
export const descriptionList = list("dl");
export const timeline = list("ol");
export const steps: Standard[] = [...list("ol"), current];
export const prose = div;
export const chat = div;

export const carousel: Standard[] = [
  ...div,
  css("scroll-snap-type"),
  differs(
    "carousel/",
    "Carousel (Slide Show or Image Rotator)",
    "The pattern has buttons for the next and the previous slide, and for stopping a slide show. This one is a box that scrolls, and it never moves by itself.",
  ),
];

export const skipLink: Standard[] = [
  spec("text-level-semantics.html", "the-a-element", "the a element"),
  element("a"),
  {
    url: "https://www.w3.org/WAI/WCAG22/Techniques/general/G1",
    title: "WCAG technique G1: a link at the top of the page that goes to the main content",
    relation: "follows",
  },
];

export const navbar: Standard[] = [
  spec("sections.html", "the-header-element", "the header element"),
  element("header"),
  current,
];

/** The links of a Navbar: a nav that is a popover. */
export const navbarMenu: Standard[] = [...nav, attribute("popover"), current];

export const sidebar: Standard[] = [...nav, current];
export const bottomNav: Standard[] = [...nav, current];

export const tree: Standard[] = [
  ...list("ul"),
  element("details"),
  differs(
    "treeview/",
    "Tree View",
    "A tree view is moved through with the arrow keys, which need script. This is a list of `<details>`, reached with Tab and opened with Enter, and it is announced as a list.",
  ),
];

export const fileInput = [
  spec("input.html", "file-upload-state-(type=file)", "the file upload state of the input element"),
  {
    url: `${MDN}HTML/Reference/Elements/input/file`,
    title: 'MDN: <input type="file">',
    relation: "reference",
  },
] satisfies Standard[];

export const numberField = [
  spec("input.html", "number-state-(type=number)", "the number state of the input element"),
  {
    url: `${MDN}HTML/Reference/Elements/input/number`,
    title: 'MDN: <input type="number">',
    relation: "reference",
  },
  follows("spinbutton/", "Spinbutton"),
] satisfies Standard[];

export const otpField = [
  ...input,
  {
    url: `${MDN}HTML/Reference/Attributes/autocomplete`,
    title: "MDN: the autocomplete attribute, and its one-time-code value",
    relation: "reference",
  },
] satisfies Standard[];

export const rating = [...slider, follows("slider/", "Slider")] satisfies Standard[];
