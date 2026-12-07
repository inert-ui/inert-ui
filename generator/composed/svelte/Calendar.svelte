<!--
  Part of inert-ui. Written by hand, once per framework: it prints a whole
  month from a handful of props, which one description cannot say. It is held
  to html/calendar.html like the rest.
-->
<!--
  @component
  inert-ui: A month to pick a day from. Each day is a radio, so the chosen date is submitted with the form as `YYYY-MM-DD`. The arrows are links to the month before and after. Prints `<table class="in-calendar">`.
-->
<script lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements";
  import { calendarMonth, type CalendarChoice } from "./month.ts";
  import "../../css/tokens.css";
  import "../../css/base.css";
  import "../../css/button.css";
  import "../../css/popover.css";
  import "../../css/menu.css";
  import "../../css/calendar.css";

  type Native = SvelteHTMLElements["table"];
  /** Every attribute of `<table>` goes to the table, and `lang` names its months and days. */
  interface Props extends Omit<Native, "children"> {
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

  let {
    name,
    value,
    min,
    max,
    required,
    inMonth,
    inMonthHref,
    inWeekStart,
    onInValueChange,
    onchange,
    class: className,
    ...rest
  }: Props = $props();

  // An id is not state. It only ties the parts of this component together.
  const generatedId = $props.id();
  const base = $derived(rest.id ?? generatedId);
  const month = $derived(
    calendarMonth({
      month: inMonth,
      value,
      min,
      max,
      weekStart: inWeekStart,
      lang: rest.lang ?? undefined,
    }),
  );
  const named = $derived(rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined);

  // The consumer's own native handler runs first.
  function chosen(event: Event & { currentTarget: EventTarget & HTMLTableElement }): void {
    onchange?.(event);
    onInValueChange?.((event.target as HTMLInputElement).value);
  }
</script>

<!-- A button that opens a menu of links to other months or years. -->
{#snippet choose(which: string, text: string, label: string, choices: CalendarChoice[], href: (month: string) => string)}<button class="in-button in-calendar-choose" type="button" data-size="sm" aria-label={label} commandfor="{base}-{which}" command="toggle-popover">{text}</button><div class="in-popover in-menu in-calendar-menu" popover="" id="{base}-{which}">{#each choices as choice (choice.month)}{#if choice.disabled}<a class="in-menu-item" aria-disabled="true">{choice.label}</a>{:else}<a class="in-menu-item" href={href(choice.month)} aria-current={choice.current ? "true" : undefined}>{choice.label}</a>{/if}{/each}</div>{/snippet}

<table
  {...rest}
  aria-labelledby={named ? rest["aria-labelledby"] : `${base}-month`}
  class={["in-calendar", className]}
  onchange={onInValueChange ? chosen : onchange}
><caption>{#if inMonthHref}<a class="in-button in-calendar-previous" data-variant="ghost" data-size="sm" href={inMonthHref(month.previous)} aria-label="Previous month"></a>{/if}<span id="{base}-month" hidden={inMonthHref ? true : undefined}>{month.label}</span>{#if inMonthHref}{@render choose("months", month.monthShort, `Month: ${month.monthLong}`, month.months, inMonthHref)}{@render choose("years", month.year, `Year: ${month.year}`, month.years, inMonthHref)}{/if}{#if inMonthHref}<a class="in-button in-calendar-next" data-variant="ghost" data-size="sm" href={inMonthHref(month.next)} aria-label="Next month"></a>{/if}</caption><thead><tr>{#each month.weekdays as weekday (weekday.long)}<th scope="col" aria-label={weekday.long}>{weekday.short}</th>{/each}</tr></thead><tbody>{#each month.weeks as week (week[0]?.date)}<tr>{#each week as day (day.date)}{#if day.outside}<td data-outside="" aria-hidden="true">{day.day}</td>{:else}<td><label><input type="radio" name={name ?? base} value={day.date} aria-label={day.label} checked={value === day.date} disabled={day.disabled} {required} />{day.day}</label></td>{/if}{/each}</tr>{/each}</tbody></table>
