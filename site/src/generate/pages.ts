// Which components each page documents. A page is one file in snippets/; the
// first component named is the one the page is about, the rest are its parts.
import type { Kind } from "../../../components/describe.ts";

export interface Page {
  /** The file in snippets/ and the last part of the address. */
  name: string;
  title: string;
  group: "Components" | "Forms";
  /** Names of the descriptions shown under "Component API", in order. */
  components: readonly string[];
  /** Where the page's level is not that of its first component. */
  kind?: Kind;
  /** Where the page's one line is not the summary of its first component. */
  summary?: string;
}

const page = (
  group: Page["group"],
  name: string,
  title: string,
  components: readonly string[],
  kind?: Kind,
  summary?: string,
): Page => ({
  name,
  title,
  group,
  components,
  ...(kind ? { kind } : {}),
  ...(summary ? { summary } : {}),
});

export const pages: readonly Page[] = [
  page("Components", "accordion", "Accordion", ["Accordion", "Details", "DetailsContent"]),
  page("Components", "alert", "Alert", ["Alert"]),
  page("Components", "avatar", "Avatar", ["Avatar"]),
  page("Components", "badge", "Badge", ["Badge"]),
  page("Components", "breadcrumb", "Breadcrumb", ["Breadcrumb"]),
  page("Components", "button-group", "Button group", ["ButtonGroup"]),
  page("Components", "button", "Button", ["Button"]),
  page("Components", "calendar", "Calendar", ["Calendar"]),
  page("Components", "card", "Card", ["Card"]),
  page("Components", "confirm-dialog", "Confirm dialog", ["ConfirmDialog"]),
  page("Components", "dialog", "Dialog", ["Dialog", "DialogHeader", "DialogBody", "DialogFooter"]),
  page("Components", "drawer", "Drawer", ["Drawer"]),
  page("Components", "empty", "Empty", ["Empty"]),
  page("Components", "hover-card", "Hover card", ["HoverCard"]),
  page("Components", "item", "Item", ["Item"]),
  page("Components", "kbd", "Kbd", ["Kbd"]),
  page("Components", "menu", "Menu", ["Menu", "MenuItem", "MenuLink", "Separator"]),
  page("Components", "meter", "Meter", ["Meter"]),
  page("Components", "pagination", "Pagination", ["Pagination"]),
  page("Components", "popover", "Popover", ["Popover"]),
  page("Components", "progress", "Progress", ["Progress"]),
  page("Components", "scroll-area", "Scroll area", ["ScrollArea"]),
  page("Components", "skeleton", "Skeleton", ["Skeleton"]),
  page("Components", "spinner", "Spinner", ["Spinner"]),
  page("Components", "table", "Table", ["Table", "TableScroll"]),
  page("Components", "tabs", "Tabs", ["Tabs", "Tab", "TabPanel"]),
  page("Components", "toast", "Toast", ["Toast", "Toaster"]),
  page("Components", "tooltip", "Tooltip", ["Tooltip"]),
  page("Forms", "checkbox", "Checkbox", ["Checkbox", "Choice", "Fieldset"]),
  page("Forms", "date-picker", "Date picker", ["DatePicker"]),
  page("Forms", "field", "Field", ["Field"]),
  page("Forms", "input", "Input", ["Input"]),
  page("Forms", "input-group", "Input group", ["InputGroup", "InputGroupText"]),
  // HTML has no dropdown that takes several values, so this one is put together.
  page(
    "Forms",
    "multi-select",
    "Multi-select",
    ["Select", "Option"],
    "composed",
    "A select that takes several values, built from a button, a popover and a checkbox for each option.",
  ),
  page("Forms", "radio", "Radio", ["Radio", "Choice", "Fieldset"]),
  page("Forms", "select", "Select", ["Select", "Option"]),
  page("Forms", "segmented", "Segmented", ["Segmented", "Segment"]),
  page("Forms", "slider", "Slider", ["Slider"]),
  page("Forms", "switch", "Switch", ["Switch", "Choice"]),
  page("Forms", "textarea", "Textarea", ["Textarea"]),
  page("Forms", "toggle", "Toggle", ["Toggle"]),
];

export const slug = (p: Page): string => `docs/components/${p.name}`;
