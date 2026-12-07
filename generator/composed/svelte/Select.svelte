<!--
  Part of inert-ui. Written by hand, once per framework: with `inMultiple` a
  Select prints other markup altogether, so it is not generated. It is held to
  html/select.html and html/multi-select.html like the rest.
-->
<!--
  @component
  inert-ui: A select whose picker and options are styled where the browser allows, and native elsewhere. Its options are `Option`s and may hold markup. Prints `<select class="in-select">`.

  With `inMultiple` it takes several values. HTML has no dropdown for that, so it is composed: a button, a popover and a checkbox for each option. Prints `<div class="in-multiselect">`.
-->
<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { SvelteHTMLElements } from "svelte/elements";

  /** An option given as data. Any other key is an attribute of the option, such as `disabled`. */
  export interface SelectOption
    extends Omit<SvelteHTMLElements["option"], "value" | "content" | "children"> {
    value: string;
    /** The content of the option: text, or a snippet. Defaults to the value. */
    content?: string | Snippet | undefined;
  }
</script>

<script lang="ts">
  import Option from "./Option.svelte";
  import { offerRows, take } from "./context.ts";
  import "../../css/tokens.css";
  import "../../css/base.css";
  import "../../css/select.css";
  import "../../css/button.css";
  import "../../css/popover.css";
  import "../../css/checkbox.css";
  import "../../css/choice.css";
  import "../../css/multiselect.css";

  interface Sized {
    /** inert-ui: The height: `sm` or `lg`. Defaults to the height shared by Button, Input and Select. Sets `data-size`. */
    inSize?: "sm" | "lg" | undefined;
  }

  type SelectAttrs = SvelteHTMLElements["select"];
  type ButtonAttrs = SvelteHTMLElements["button"];

  /** A Select that takes one value: every attribute of `<select>`. */
  interface Single extends SelectAttrs, Sized {
    inMultiple?: false | undefined;
    inLabel?: undefined;
    /** inert-ui: Called with the value of the chosen option when the choice changes. */
    onInValueChange?: ((value: string) => void) | undefined;
  }

  /**
   * A Select that takes several values. Every attribute of `<button>` goes to
   * the closed control, `name` goes to the checkboxes and `class` to the box
   * around both.
   */
  interface Multiple extends Omit<ButtonAttrs, "name" | "value" | "type">, Sized {
    /** inert-ui: Whether several options can be chosen. The form gets one value for each ticked option, under the same `name`. */
    inMultiple: true;
    /** inert-ui: The text on the closed multi-select, followed by a count of the ticked options. Required with `inMultiple`. */
    inLabel: string;
    /** The name every ticked value is submitted under, one entry per value. */
    name?: string | undefined;
    /** inert-ui: Called with an array of every ticked value when an option is ticked or unticked. */
    onInValueChange?: ((values: string[]) => void) | undefined;
  }

  /** The options as data, or as children: one or the other. */
  type Options =
    | {
        /** inert-ui: The options, in place of children. Each is a string, used as both value and text, or `{ value, content }`; any other key, such as `disabled`, is an attribute of the `<option>`. */
        inOptions: readonly (string | SelectOption)[];
        children?: never;
      }
    | {
        inOptions?: undefined;
        /** The options of the select: `Option`s, and `<optgroup>`s holding them. */
        children?: Snippet;
      };

  type Props = (Omit<Single, "children"> | Omit<Multiple, "children">) & Options;

  let {
    inMultiple,
    inLabel,
    inSize,
    name,
    onInValueChange,
    onchange,
    id,
    class: className,
    inOptions,
    children,
    ...rest
  }: Props = $props();

  /** An option's own attributes, once what it shows is taken out. */
  const optionAttrs = (option: SelectOption) => {
    const { content, ...attrs } = option;
    void content;
    return attrs;
  };

  // An id is not state. It only ties the parts of this component together.
  const generatedId = $props.id();
  // In a Field, this is the control its label, hint and error belong to.
  const field = take("control");
  const control = $derived(field?.(rest).id ?? id ?? generatedId);
  // Tells the options inside whether they are rows. It passes a name down. It is not state.
  offerRows({ multiple: () => inMultiple === true, name: () => name ?? undefined });

  // The consumer's own native handler runs first.
  function chosen(event: Event & { currentTarget: EventTarget & HTMLSelectElement }): void {
    (onchange as SelectAttrs["onchange"])?.(event);
    (onInValueChange as (value: string) => void)(event.currentTarget.value);
  }

  // A change in any checkbox reaches the list. It asks the page which are ticked.
  function ticked(event: Event & { currentTarget: EventTarget & HTMLFieldSetElement }): void {
    const boxes = event.currentTarget.querySelectorAll<HTMLInputElement>(".in-checkbox:checked");
    (onInValueChange as (values: string[]) => void)(Array.from(boxes, (box) => box.value));
  }
</script>

{#snippet options()}{#if inOptions}{#each inOptions as option, index (index)}{#if typeof option === "string"}<Option value={option}>{option}</Option>{:else}<Option {...optionAttrs(option)}>{#if typeof option.content === "function"}{@render option.content()}{:else}{option.content ?? option.value}{/if}</Option>{/if}{/each}{:else}{@render children?.()}{/if}{/snippet}

{#if inMultiple}<div class={["in-multiselect", className]}
    ><button
      {...rest as ButtonAttrs}
      {...field?.(rest)}
      class="in-button"
      type="button"
      id={control}
      data-size={inSize}
      commandfor={control + "-options"}
      command="toggle-popover"
      onchange={onchange as ButtonAttrs["onchange"]}>{inLabel}</button
    ><fieldset
      class="in-popover in-multiselect-options"
      id={control + "-options"}
      popover=""
      aria-labelledby={control}
      disabled={(rest as ButtonAttrs).disabled}
      onchange={onInValueChange ? ticked : undefined}>{@render options()}</fieldset
    ><span class="in-multiselect-count" aria-hidden="true"></span></div
  >{:else}<select
    {id}
    {name}
    {...rest as SelectAttrs}
    {...field?.(rest)}
    class={["in-select", className]}
    data-size={inSize}
    onchange={onInValueChange ? chosen : (onchange as SelectAttrs["onchange"])}
    ><button><selectedcontent></selectedcontent></button>{@render options()}</select
  >{/if}
