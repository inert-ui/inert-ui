// Every component the generator knows, in the order they are exported.
import type { Description } from "./describe.ts";
import badge from "./badge.ts";
import breadcrumb from "./breadcrumb.ts";
import button from "./button.ts";
import calendar from "./calendar.ts";
import choice from "./choice.ts";
import confirmDialog from "./confirm-dialog.ts";
import content from "./content.ts";
import datePicker from "./date-picker.ts";
import details from "./details.ts";
import display from "./display.ts";
import dialog from "./dialog.ts";
import field from "./field.ts";
import fields from "./fields.ts";
import group from "./group.ts";
import hoverCard from "./hover-card.ts";
import icon from "./icon.ts";
import input from "./input.ts";
import layout from "./layout.ts";
import light from "./light.ts";
import navigation from "./navigation.ts";
import option from "./option.ts";
import popover from "./popover.ts";
import select from "./select.ts";
import slider from "./slider.ts";
import table from "./table.ts";
import tabs from "./tabs.ts";
import textarea from "./textarea.ts";
import toast from "./toast.ts";
import tooltip from "./tooltip.ts";

export const descriptions: readonly Description[] = [
  button,
  badge,
  icon,
  input,
  textarea,
  select,
  option,
  slider,
  datePicker,
  field,
  ...choice,
  ...dialog,
  confirmDialog,
  ...popover,
  tooltip,
  hoverCard,
  ...details,
  ...table,
  breadcrumb,
  calendar,
  ...display,
  ...tabs,
  ...group,
  ...toast,
  ...layout,
  ...light,
  ...content,
  ...navigation,
  ...fields,
];
