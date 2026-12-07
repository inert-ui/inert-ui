import { component } from "./describe.ts";
import * as standards from "./standards.ts";

export default component({
  name: "Calendar",
  standards: standards.calendar,
  kind: "composed",
  summary:
    "A month to pick a day from, printed on the server. Each day is a radio, so the chosen date is submitted with the form as `YYYY-MM-DD`, and nothing reloads. The arrows, and the month and year menus, are links to other months. `name`, `value`, `min`, `max` and `required` work as on a date input.",
  element: "table",
  class: "in-calendar",
  css: "calendar.css",
  prints:
    '`<table class="in-calendar">`: the month in its `<caption>`, a `<th>` for each weekday, and a `<label>` around `<input type="radio">` for each day',
  // Written by hand: it prints a whole month from a handful of props.
  composed: {
    props: {
      inMonth:
        'The month shown, as `"YYYY-MM"`. Defaults to the month of `value`, or the current month.',
      inMonthHref:
        'A function from a month, as `"YYYY-MM"`, to the address that shows it, such as `` (month) => `?month=${month}` ``. With it, the Calendar has arrows and month and year menus of links; without it, it shows one month.',
      inWeekStart: 'The first day of the week: `"sunday"` or `"monday"`. Defaults to `"sunday"`.',
      onInValueChange:
        "Called with the chosen date, as `YYYY-MM-DD`, when a day is picked. Not in Astro.",
    },
  },
});
