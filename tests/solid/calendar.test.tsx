// The contract for Calendar: the Solid component prints exactly html/calendar.html.
import { renderToString } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { expect, test } from "vitest";
import { Calendar } from "../../generated/solid/index.ts";
import { fixture, normalise } from "../unit/html.ts";

const render = (view: () => JSX.Element): string => normalise(renderToString(view));

test("Calendar prints the fixture's markup", () => {
  const html = fixture("calendar");
  expect(html).toContain(
    render(() => (
      <Calendar id="due" value="2026-11-29" inMonthHref={(month) => `?month=${month}`} />
    )),
  );
  expect(html).toContain(
    render(() => (
      <Calendar id="trip" inMonth="2026-02" min="2026-02-10" max="2026-02-20" required />
    )),
  );
  expect(html).toContain(
    render(() => (
      <Calendar id="leap" name="day" inMonth="2028-02" inWeekStart="monday" lang="en-GB" />
    )),
  );
});

test("Calendar names itself from its month and groups its days, with no id written", () => {
  const html = render(() => <Calendar inMonth="2026-11" />);
  const name = /name="([^"]+)"/.exec(html)?.[1] ?? "";
  expect(name).toMatch(/\S/);
  expect(html).toContain(`aria-labelledby="${name}-month"`);
  expect(render(() => <Calendar inMonth="2026-11" aria-label="Due date" />)).not.toContain(
    "aria-labelledby",
  );
});
