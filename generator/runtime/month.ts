// Part of inert-ui. The generator copies this file next to the components
// that import it. Edit it here: it is checked and linted here too.
//
// The month a Calendar shows, worked out from its props. Every framework's
// Calendar prints what this returns, so the four cannot disagree about which
// day falls where. Dates are plain "YYYY-MM-DD" strings and all the maths is in
// UTC, so a server in another time zone prints the same month.

/** A month, as "YYYY-MM". */
export type MonthString = `${number}-${number}`;

export interface CalendarDay {
  /** "YYYY-MM-DD". */
  date: string;
  /** The day of the month, 1 to 31. */
  day: number;
  /** Whether the day belongs to the month before or after. */
  outside: boolean;
  /** Whether the day is before `min` or after `max`. */
  disabled: boolean;
  /** The whole date, spelled out in the Calendar's language. */
  label: string;
}

export interface CalendarWeekday {
  /** One or two letters, as the column heading shows it. */
  short: string;
  /** The whole name, as it is read out. */
  long: string;
}

/** A month or a year to jump to, as the month and year menus list it. */
export interface CalendarChoice {
  /** The month it shows, "YYYY-MM". */
  month: MonthString;
  /** Its name in the menu, such as "January" or "2026". */
  label: string;
  /** Whether it is the one shown now. */
  current: boolean;
  /** Whether it lies wholly before `min` or after `max`. */
  disabled: boolean;
}

export interface CalendarMonth {
  /** "YYYY-MM". */
  month: MonthString;
  /** The month and the year, spelled out, such as "November 2026". */
  label: string;
  /** The month alone, short, such as "Nov", and in full, such as "November". */
  monthShort: string;
  monthLong: string;
  /** The year, such as "2026". */
  year: string;
  /** The twelve months of the year shown. */
  months: CalendarChoice[];
  /** The years around it: from `min` to `max`, or ten either side where they are not given. */
  years: CalendarChoice[];
  previous: MonthString;
  next: MonthString;
  weekdays: CalendarWeekday[];
  /** Whole weeks, each of seven days. */
  weeks: CalendarDay[][];
}

export interface CalendarOptions {
  /** The month to show, "YYYY-MM". */
  month?: string | undefined;
  /** The chosen date. Its month is shown when `month` is not given. */
  value?: string | undefined;
  min?: string | undefined;
  max?: string | undefined;
  weekStart?: "sunday" | "monday" | undefined;
  lang?: string | undefined;
  /** Stands in for the present, so a test can pin the current month. */
  now?: Date | undefined;
}

const MONTH = /^(\d{4})-(\d{2})/;
const DAY = 24 * 60 * 60 * 1000;

const pad = (n: number, width = 2): string => String(n).padStart(width, "0");
const iso = (time: Date): string =>
  `${pad(time.getUTCFullYear(), 4)}-${pad(time.getUTCMonth() + 1)}-${pad(time.getUTCDate())}`;
const monthOf = (time: Date): MonthString => iso(time).slice(0, 7) as MonthString;

/** The first day of the month that `text` starts with, or undefined if it does not start with one. */
function firstOf(text: string | undefined): Date | undefined {
  const match = text ? MONTH.exec(text) : null;
  if (!match) return undefined;
  const month = Number(match[2]);
  if (month < 1 || month > 12) return undefined;
  return new Date(Date.UTC(Number(match[1]), month - 1, 1));
}

/** Everything a Calendar prints for one month. */
export function calendarMonth(options: CalendarOptions): CalendarMonth {
  const lang = options.lang ?? "en";
  if (options.month !== undefined && !firstOf(options.month)) {
    throw new Error(`inert-ui: Calendar's inMonth must be "YYYY-MM", not "${options.month}"`);
  }
  const now = options.now ?? new Date();
  const first =
    firstOf(options.month) ??
    firstOf(options.value) ??
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const year = first.getUTCFullYear();
  const index = first.getUTCMonth();

  const format = (style: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang, { ...style, timeZone: "UTC" });
  const spelled = format({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const narrow = format({ weekday: "narrow" });
  const long = format({ weekday: "long" });

  // 4 January 1970 was a Sunday.
  const offset = options.weekStart === "monday" ? 1 : 0;
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const day = new Date((3 + i + offset) * DAY);
    return { short: narrow.format(day), long: long.format(day) };
  });

  // Back to the start of the week the 1st falls in, then whole weeks until the month is done.
  const lead = (first.getUTCDay() - offset + 7) % 7;
  const start = first.getTime() - lead * DAY;
  const length = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  const count = Math.ceil((lead + length) / 7) * 7;

  const weeks: CalendarDay[][] = [];
  for (let i = 0; i < count; i++) {
    const time = new Date(start + i * DAY);
    const date = iso(time);
    const day: CalendarDay = {
      date,
      day: time.getUTCDate(),
      outside: time.getUTCMonth() !== index,
      disabled:
        (options.min !== undefined && date < options.min) ||
        (options.max !== undefined && date > options.max),
      label: spelled.format(time),
    };
    if (i % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1]?.push(day);
  }

  // A month can be jumped to unless all of it is outside `min` and `max`.
  const lowest = options.min?.slice(0, 7);
  const highest = options.max?.slice(0, 7);
  const outside = (month: string) =>
    (lowest !== undefined && month < lowest) || (highest !== undefined && month > highest);
  const shortMonth = format({ month: "short" });
  const longMonth = format({ month: "long" });
  const yearOnly = format({ year: "numeric" });

  const months = Array.from({ length: 12 }, (_, i) => {
    const time = new Date(Date.UTC(year, i, 1));
    const month = monthOf(time);
    return { month, label: longMonth.format(time), current: i === index, disabled: outside(month) };
  });

  // A year opens on the same month, or the nearest one that can be picked.
  const from = options.min ? Number(options.min.slice(0, 4)) : year - 10;
  const to = options.max ? Number(options.max.slice(0, 4)) : year + 10;
  const years: CalendarChoice[] = [];
  for (let y = Math.min(from, year); y <= Math.max(to, year); y++) {
    let month = monthOf(new Date(Date.UTC(y, index, 1)));
    if (lowest !== undefined && month < lowest) month = lowest as MonthString;
    if (highest !== undefined && month > highest) month = highest as MonthString;
    years.push({
      month,
      label: yearOnly.format(new Date(Date.UTC(y, 0, 1))),
      current: y === year,
      disabled: outside(month),
    });
  }

  return {
    month: monthOf(first),
    label: format({ month: "long", year: "numeric" }).format(first),
    monthShort: shortMonth.format(first),
    monthLong: longMonth.format(first),
    year: yearOnly.format(first),
    months,
    years,
    previous: monthOf(new Date(Date.UTC(year, index - 1, 1))),
    next: monthOf(new Date(Date.UTC(year, index + 1, 1))),
    weekdays,
    weeks,
  };
}
