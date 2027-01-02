// Part of inert-ui. Written by hand, once per framework: it prints a whole
// month from a handful of props, which one description cannot say. It is held
// to html/calendar.html like the rest.
import { defineComponent, h, useId } from "vue";
import type { IntrinsicElementAttributes, VNode } from "vue";
import { calendarMonth, type CalendarChoice } from "./month.ts";
import { after, flag, list, ours } from "./vnodes.ts";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/button.css";
import "../../css/popover.css";
import "../../css/menu.css";
import "../../css/calendar.css";

type Native = IntrinsicElementAttributes["table"];

/** Every attribute of `<table>` goes to the table, and `lang` names its months and days. */
export interface CalendarProps extends Native {
  /** The name the chosen date is submitted under. Defaults to the Calendar's `id`. */
  name?: string | undefined;
  /** The date chosen to begin with, as `YYYY-MM-DD`. */
  value?: string | undefined;
  /** The first date that can be picked, as `YYYY-MM-DD`. */
  min?: string | undefined;
  /** The last date that can be picked, as `YYYY-MM-DD`. */
  max?: string | undefined;
  /** Whether a date must be picked before the form is submitted. */
  required?: boolean | undefined;
  /** inert-ui: The month shown, as `"YYYY-MM"`. Defaults to the month of the chosen date, or the current month. */
  inMonth?: string | undefined;
  /** inert-ui: A function from a month, as `"YYYY-MM"`, to the address that shows it. With it, the Calendar has arrows and month and year menus; without it, it shows one month. */
  inMonthHref?: ((month: string) => string) | undefined;
  /** inert-ui: The first day of the week. Defaults to `"sunday"`. */
  inWeekStart?: "sunday" | "monday" | undefined;
  /** inert-ui: Called with the chosen date, as `YYYY-MM-DD`, when a day is picked. */
  onInValueChange?: ((value: string) => void) | undefined;
  /** What `v-model` holds: the chosen date, as `YYYY-MM-DD`. */
  modelValue?: string | undefined;
  /** The listener `v-model` passes. Write `v-model`, not this. */
  "onUpdate:modelValue"?: ((value: string) => void) | undefined;
}

/** inert-ui: A month to pick a day from. Each day is a radio, so the chosen date is submitted with the form as `YYYY-MM-DD`. The arrows are links to the month before and after. Prints `<table class="in-calendar">`. */
export const Calendar = /* @__PURE__ */ ours(
  defineComponent(
    (props: CalendarProps, { attrs }) => {
      // An id is not state. It only ties the parts of this component together.
      const generatedId = useId();
      return () => {
        const base = typeof attrs.id === "string" ? attrs.id : generatedId;
        const lang = typeof attrs.lang === "string" ? attrs.lang : undefined;
        const chosen = props.modelValue ?? props.value;
        const href = props.inMonthHref;
        const month = calendarMonth({
          month: props.inMonth,
          value: chosen,
          min: props.min,
          max: props.max,
          weekStart: props.inWeekStart,
          lang,
        });
        const named = attrs["aria-label"] !== undefined || attrs["aria-labelledby"] !== undefined;
        const heard = props.onInValueChange ?? props["onUpdate:modelValue"];
        const arrow = (to: string, which: "previous" | "next", label: string): VNode | undefined =>
          href
            ? h("a", {
                class: `in-button in-calendar-${which}`,
                "data-variant": "ghost",
                "data-size": "sm",
                href: href(to),
                "aria-label": label,
              })
            : undefined;
        // A button that opens a menu of links to other months or years.
        const choose = (
          which: "months" | "years",
          text: string,
          label: string,
          choices: CalendarChoice[],
        ): VNode[] =>
          href
            ? [
                h(
                  "button",
                  {
                    class: "in-button in-calendar-choose",
                    type: "button",
                    "data-size": "sm",
                    "aria-label": label,
                    commandfor: `${base}-${which}`,
                    command: "toggle-popover",
                  },
                  text,
                ),
                h(
                  "div",
                  {
                    class: "in-popover in-menu in-calendar-menu",
                    popover: "",
                    id: `${base}-${which}`,
                  },
                  choices.map((choice) =>
                    choice.disabled
                      ? h(
                          "a",
                          { key: choice.month, class: "in-menu-item", "aria-disabled": "true" },
                          choice.label,
                        )
                      : h(
                          "a",
                          {
                            key: choice.month,
                            class: "in-menu-item",
                            href: href(choice.month),
                            "aria-current": choice.current ? "true" : undefined,
                          },
                          choice.label,
                        ),
                  ),
                ),
              ]
            : [];
        return h(
          "table",
          {
            ...attrs,
            "aria-labelledby": named ? attrs["aria-labelledby"] : `${base}-month`,
            class: ["in-calendar", attrs.class],
            onChange: heard
              ? after(attrs.onChange, (event: Event) => {
                  // The day that changed, not the table the event reached.
                  const value = (event.target as HTMLInputElement).value;
                  props.onInValueChange?.(value);
                  props["onUpdate:modelValue"]?.(value);
                })
              : attrs.onChange,
          },
          [
            h(
              "caption",
              null,
              list(
                arrow(month.previous, "previous", "Previous month"),
                h("span", { id: `${base}-month`, hidden: href ? true : undefined }, month.label),
                ...choose("months", month.monthShort, `Month: ${month.monthLong}`, month.months),
                ...choose("years", month.year, `Year: ${month.year}`, month.years),
                arrow(month.next, "next", "Next month"),
              ),
            ),
            h(
              "thead",
              null,
              h(
                "tr",
                null,
                month.weekdays.map((weekday) =>
                  h(
                    "th",
                    { key: weekday.long, scope: "col", "aria-label": weekday.long },
                    weekday.short,
                  ),
                ),
              ),
            ),
            h(
              "tbody",
              null,
              month.weeks.map((week) =>
                h(
                  "tr",
                  { key: week[0]?.date ?? "" },
                  week.map((day) =>
                    day.outside
                      ? h(
                          "td",
                          { key: day.date, "data-outside": "", "aria-hidden": "true" },
                          day.day,
                        )
                      : h(
                          "td",
                          { key: day.date },
                          h("label", null, [
                            h("input", {
                              type: "radio",
                              name: props.name ?? base,
                              value: day.date,
                              "aria-label": day.label,
                              checked: chosen === day.date,
                              disabled: day.disabled || undefined,
                              required: flag(props.required),
                            }),
                            day.day,
                          ]),
                        ),
                  ),
                ),
              ),
            ),
          ],
        );
      };
    },
    {
      name: "Calendar",
      inheritAttrs: false,
      props: [
        "name",
        "value",
        "min",
        "max",
        "required",
        "inMonth",
        "inMonthHref",
        "inWeekStart",
        "onInValueChange",
        "modelValue",
        "onUpdate:modelValue",
      ],
    },
  ),
);
