// Part of inert-ui. Written by hand, once per framework: it prints a whole
// month from a handful of props, which one description cannot say. It is held
// to html/calendar.html like the rest.
import { useId } from "react";
import type { ComponentProps, ReactElement } from "react";
import { calendarMonth, type CalendarChoice } from "./month.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/button.css";
import "../../css/popover.css";
import "../../css/menu.css";
import "../../css/calendar.css";

/** Every attribute of `<table>` goes to the table, and `lang` names its months and days. */
export interface CalendarProps extends Omit<ComponentProps<"table">, "children"> {
  /** The name the chosen date is submitted under. Defaults to the Calendar's `id`. */
  name?: string | undefined;
  /** The chosen date, as `YYYY-MM-DD`, when you hold it yourself. */
  value?: string | undefined;
  /** The date chosen to begin with, as `YYYY-MM-DD`. */
  defaultValue?: string | undefined;
  /** The first date that can be picked, as `YYYY-MM-DD`. */
  min?: string | undefined;
  /** The last date that can be picked, as `YYYY-MM-DD`. */
  max?: string | undefined;
  /** Whether a date must be picked before the form is submitted. */
  required?: boolean | undefined;
  /** inert-ui: The month shown, as `"YYYY-MM"`. Defaults to the month of `value`, or the current month. */
  inMonth?: string | undefined;
  /** inert-ui: A function from a month, as `"YYYY-MM"`, to the address that shows it. With it, the Calendar has arrows and month and year menus; without it, it shows one month. */
  inMonthHref?: ((month: string) => string) | undefined;
  /** inert-ui: The first day of the week. Defaults to `"sunday"`. */
  inWeekStart?: "sunday" | "monday" | undefined;
  /** inert-ui: Called with the chosen date, as `YYYY-MM-DD`, when a day is picked. */
  onInValueChange?: ((value: string) => void) | undefined;
}

/** inert-ui: A month to pick a day from. Each day is a radio, so the chosen date is submitted with the form as `YYYY-MM-DD`. The arrows are links to the month before and after. Prints `<table class="in-calendar">`. */
export function Calendar({
  name,
  value,
  defaultValue,
  min,
  max,
  required,
  inMonth,
  inMonthHref,
  inWeekStart,
  onInValueChange,
  onChange,
  id,
  lang,
  className,
  ...rest
}: CalendarProps): ReactElement {
  // An id is not state: this stays a Server Component.
  const generatedId = useId();
  const base = id ?? generatedId;
  const month = calendarMonth({
    month: inMonth,
    value: value ?? defaultValue,
    min,
    max,
    weekStart: inWeekStart,
    lang,
  });
  const named = rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined;
  const arrow = (to: string, which: "previous" | "next", label: string) =>
    inMonthHref ? (
      <a
        className={`in-button in-calendar-${which}`}
        data-variant="ghost"
        data-size="sm"
        href={inMonthHref(to)}
        aria-label={label}
      />
    ) : null;
  // A button that opens a menu of links to other months or years.
  const choose = (
    which: "months" | "years",
    text: string,
    label: string,
    choices: CalendarChoice[],
  ) =>
    inMonthHref ? (
      <>
        <button
          className="in-button in-calendar-choose"
          type="button"
          data-size="sm"
          aria-label={label}
          commandfor={`${base}-${which}`}
          command="toggle-popover"
        >
          {text}
        </button>
        <div className="in-popover in-menu in-calendar-menu" popover="" id={`${base}-${which}`}>
          {choices.map((choice) =>
            choice.disabled ? (
              <a key={choice.month} className="in-menu-item" aria-disabled="true">
                {choice.label}
              </a>
            ) : (
              <a
                key={choice.month}
                className="in-menu-item"
                href={inMonthHref(choice.month)}
                aria-current={choice.current ? "true" : undefined}
              >
                {choice.label}
              </a>
            ),
          )}
        </div>
      </>
    ) : null;
  return (
    <table
      {...rest}
      id={id}
      lang={lang}
      aria-labelledby={named ? rest["aria-labelledby"] : `${base}-month`}
      className={className ? `in-calendar ${className}` : "in-calendar"}
      onChange={
        onInValueChange
          ? (event) => {
              onChange?.(event);
              // The day that changed, not the table the event reached.
              onInValueChange((event.nativeEvent.target as HTMLInputElement).value);
            }
          : onChange
      }
    >
      <caption>
        {arrow(month.previous, "previous", "Previous month")}
        <span id={`${base}-month`} hidden={inMonthHref ? true : undefined}>
          {month.label}
        </span>
        {choose("months", month.monthShort, `Month: ${month.monthLong}`, month.months)}
        {choose("years", month.year, `Year: ${month.year}`, month.years)}
        {arrow(month.next, "next", "Next month")}
      </caption>
      <thead>
        <tr>
          {month.weekdays.map((weekday) => (
            <th key={weekday.long} scope="col" aria-label={weekday.long}>
              {weekday.short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {month.weeks.map((week) => (
          <tr key={week[0]?.date}>
            {week.map((day) =>
              day.outside ? (
                <td key={day.date} data-outside="" aria-hidden="true">
                  {day.day}
                </td>
              ) : (
                <td key={day.date}>
                  <label>
                    <input
                      type="radio"
                      name={name ?? base}
                      value={day.date}
                      aria-label={day.label}
                      // Held by you, the day follows `value`. Left to the browser, it starts from `defaultValue`.
                      {...(value !== undefined
                        ? { checked: value === day.date, readOnly: true }
                        : { defaultChecked: defaultValue === day.date })}
                      disabled={day.disabled || undefined}
                      required={required}
                    />
                    {day.day}
                  </label>
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
