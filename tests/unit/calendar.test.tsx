// Calendar: the month it works out, and the React component held to its fixture.
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { calendarMonth } from "../../generator/runtime/month.ts";
import { Calendar } from "../../generated/react/index.ts";
import { fixture, normalise } from "./html.ts";

const days = (month: ReturnType<typeof calendarMonth>) =>
  month.weeks.flat().filter((day) => !day.outside);

test("a month is whole weeks, from the week the 1st falls in", () => {
  const november = calendarMonth({ month: "2026-11" });
  expect(november.label).toBe("November 2026");
  expect(november.weeks).toHaveLength(5);
  expect(november.weeks.every((week) => week.length === 7)).toBe(true);
  // 1 November 2026 is a Sunday: no days of October before it, five of December after.
  expect(november.weeks[0]?.[0]).toMatchObject({ date: "2026-11-01", day: 1, outside: false });
  expect(november.weeks[4]?.map((day) => day.date).slice(-5)).toEqual([
    "2026-12-01",
    "2026-12-02",
    "2026-12-03",
    "2026-12-04",
    "2026-12-05",
  ]);
  expect(november.weeks[4]?.[6]?.outside).toBe(true);
  expect(days(november)).toHaveLength(30);
  expect(november.previous).toBe("2026-10");
  expect(november.next).toBe("2026-12");
});

test("a week can start on Monday", () => {
  const sunday = calendarMonth({ month: "2026-11" });
  const monday = calendarMonth({ month: "2026-11", weekStart: "monday" });
  expect(sunday.weekdays.map((d) => d.short).join("")).toBe("SMTWTFS");
  expect(monday.weekdays.map((d) => d.long)).toEqual([
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ]);
  // The Sunday the 1st falls on is the end of a Monday week: six days of October before it.
  expect(monday.weeks[0]?.[6]?.date).toBe("2026-11-01");
  expect(monday.weeks[0]?.[0]).toMatchObject({ date: "2026-10-26", outside: true });
  expect(monday.weeks).toHaveLength(6);
});

test("February has 29 days in a leap year, and the year turns over", () => {
  expect(days(calendarMonth({ month: "2028-02" }))).toHaveLength(29);
  expect(days(calendarMonth({ month: "2026-02" }))).toHaveLength(28);
  expect(days(calendarMonth({ month: "2100-02" }))).toHaveLength(28);
  expect(days(calendarMonth({ month: "2000-02" }))).toHaveLength(29);
  expect(calendarMonth({ month: "2026-12" }).next).toBe("2027-01");
  expect(calendarMonth({ month: "2026-01" }).previous).toBe("2025-12");
});

test("days before min and after max are disabled, the ends themselves are not", () => {
  const month = calendarMonth({ month: "2026-02", min: "2026-02-10", max: "2026-02-20" });
  const open = days(month).filter((day) => !day.disabled);
  expect(open.map((day) => day.day)).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
});

test("the month shown comes from inMonth, then the value, then the present", () => {
  expect(calendarMonth({ month: "2026-03", value: "2026-11-29" }).month).toBe("2026-03");
  expect(calendarMonth({ value: "2026-11-29" }).month).toBe("2026-11");
  expect(calendarMonth({ now: new Date(Date.UTC(2030, 6, 31, 23, 30)) }).month).toBe("2030-07");
  expect(() => calendarMonth({ month: "November" })).toThrow(/YYYY-MM/);
  expect(() => calendarMonth({ month: "2026-13" })).toThrow(/YYYY-MM/);
});

test("names are in the language asked for", () => {
  const german = calendarMonth({ month: "2026-11", lang: "de" });
  expect(german.label).toBe("November 2026");
  expect(german.weekdays[1]?.long).toBe("Montag");
  expect(calendarMonth({ month: "2026-05", lang: "fr" }).label).toBe("mai 2026");
});

const render = (element: React.ReactElement): string => normalise(renderToStaticMarkup(element));

test("the month and year menus list the year's months, and ten years either side", () => {
  const november = calendarMonth({ month: "2026-11" });
  expect([november.monthShort, november.monthLong, november.year]).toEqual([
    "Nov",
    "November",
    "2026",
  ]);
  expect(november.months.map((m) => m.month)).toEqual(
    Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}`),
  );
  expect(november.months.filter((m) => m.current).map((m) => m.label)).toEqual(["November"]);
  expect(november.years).toHaveLength(21);
  expect(november.years[0]).toMatchObject({ month: "2016-11", label: "2016", current: false });
  expect(november.years[10]).toMatchObject({ month: "2026-11", current: true });
});

test("min and max bound the menus: months outside are disabled, a year opens on a month inside", () => {
  const month = calendarMonth({ month: "2026-02", min: "2026-02-10", max: "2027-03-20" });
  expect(month.months.filter((m) => m.disabled).map((m) => m.month)).toEqual(["2026-01"]);
  expect(month.years.map((y) => [y.label, y.month, y.disabled])).toEqual([
    ["2026", "2026-02", false],
    ["2027", "2027-02", false],
  ]);
  // From December, the year after opens on March, the last month that can be picked.
  const december = calendarMonth({ month: "2026-12", min: "2026-02-10", max: "2027-03-20" });
  expect(december.years.map((y) => y.month)).toEqual(["2026-12", "2027-03"]);
});

test("without inMonthHref there are no arrows and no menus, and the month is shown as text", () => {
  const html = renderToStaticMarkup(<Calendar id="plain" inMonth="2026-11" />);
  expect(html).not.toContain("in-calendar-choose");
  expect(html).not.toContain("<a ");
  expect(html).toContain('<span id="plain-month">November 2026</span>');
});

test("Calendar prints the fixture's markup", () => {
  const html = fixture("calendar");
  expect(html).toContain(
    render(
      <Calendar id="due" defaultValue="2026-11-29" inMonthHref={(month) => `?month=${month}`} />,
    ),
  );
  expect(html).toContain(
    render(<Calendar id="trip" inMonth="2026-02" min="2026-02-10" max="2026-02-20" required />),
  );
  expect(html).toContain(
    render(<Calendar id="leap" name="day" inMonth="2028-02" inWeekStart="monday" lang="en-GB" />),
  );
});

test("Calendar names itself from its month, unless it is named, and always groups its days", () => {
  const html = render(<Calendar inMonth="2026-11" />);
  const name = /name="([^"]+)"/.exec(html)?.[1] ?? "";
  expect(name).toMatch(/\S/);
  expect(html).toContain(`aria-labelledby="${name}-month"`);
  expect(html).not.toContain("<a ");
  expect(render(<Calendar inMonth="2026-11" aria-label="Due date" />)).not.toContain(
    "aria-labelledby",
  );
  // A callback adds nothing to the markup.
  expect(render(<Calendar id="due" inMonth="2026-11" onInValueChange={() => {}} />)).toBe(
    render(<Calendar id="due" inMonth="2026-11" />),
  );
});
