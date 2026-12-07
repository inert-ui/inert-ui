// Part of inert-ui. Written by hand, once per framework: it prints a whole
// month from a handful of props, which one description cannot say. It is held
// to html/calendar.html like the rest.
import { createUniqueId, omit } from "solid-js";
import type { ComponentProps, JSX } from "@solidjs/web";
import { calendarMonth, type CalendarChoice } from "./month.ts";
import { call } from "./wire.ts";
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
  /** The chosen date, as `YYYY-MM-DD`. */
  value?: string | undefined;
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
export function Calendar(props: CalendarProps): JSX.Element {
  const rest = omit(
    props,
    "name",
    "value",
    "min",
    "max",
    "required",
    "inMonth",
    "inMonthHref",
    "inWeekStart",
    "onInValueChange",
    "onChange",
    "class",
  );
  // An id is not state. It only ties the parts of this component together.
  const generatedId = `in-${createUniqueId()}`;
  const base = () => props.id || generatedId;
  const month = () =>
    calendarMonth({
      month: props.inMonth,
      value: props.value,
      min: props.min,
      max: props.max,
      weekStart: props.inWeekStart,
      lang: typeof props.lang === "string" ? props.lang : undefined,
    });
  const named = () => props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  // The consumer's own native handler runs first.
  const onChange = (event: Event & { currentTarget: HTMLTableElement }) => {
    call(props.onChange, event);
    props.onInValueChange?.((event.target as HTMLInputElement).value);
  };
  const arrow = (to: string, which: "previous" | "next", label: string) => {
    const href = props.inMonthHref;
    return href ? (
      <a
        class={`in-button in-calendar-${which}`}
        data-variant="ghost"
        data-size="sm"
        href={href(to)}
        aria-label={label}
      />
    ) : null;
  };
  // A button that opens a menu of links to other months or years.
  const choose = (
    which: "months" | "years",
    text: string,
    label: string,
    choices: CalendarChoice[],
  ) => {
    const href = props.inMonthHref;
    return href ? (
      <>
        <button
          class="in-button in-calendar-choose"
          type="button"
          data-size="sm"
          aria-label={label}
          commandfor={`${base()}-${which}`}
          command="toggle-popover"
        >
          {text}
        </button>
        <div class="in-popover in-menu in-calendar-menu" popover="" id={`${base()}-${which}`}>
          {choices.map((choice) =>
            choice.disabled ? (
              <a class="in-menu-item" aria-disabled="true">
                {choice.label}
              </a>
            ) : (
              <a
                class="in-menu-item"
                href={href(choice.month)}
                aria-current={choice.current ? "true" : undefined}
              >
                {choice.label}
              </a>
            ),
          )}
        </div>
      </>
    ) : null;
  };
  return (
    <table
      {...rest}
      aria-labelledby={named() ? props["aria-labelledby"] : `${base()}-month`}
      class={["in-calendar", props.class]}
      onChange={"onInValueChange" in props ? onChange : props.onChange}
    >
      <caption>
        {arrow(month().previous, "previous", "Previous month")}
        <span id={`${base()}-month`} hidden={props.inMonthHref ? true : undefined}>
          {month().label}
        </span>
        {choose("months", month().monthShort, `Month: ${month().monthLong}`, month().months)}
        {choose("years", month().year, `Year: ${month().year}`, month().years)}
        {arrow(month().next, "next", "Next month")}
      </caption>
      <thead>
        <tr>
          {month().weekdays.map((weekday) => (
            <th scope="col" aria-label={weekday.long}>
              {weekday.short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {month().weeks.map((week) => (
          <tr>
            {week.map((day) =>
              day.outside ? (
                <td data-outside="" aria-hidden="true">
                  {day.day}
                </td>
              ) : (
                <td>
                  <label>
                    <input
                      type="radio"
                      name={props.name ?? base()}
                      value={day.date}
                      aria-label={day.label}
                      checked={props.value === day.date}
                      disabled={day.disabled}
                      required={props.required}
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
