// Part of inert-ui. Written by hand, once per framework: with `inItems` it
// prints its Details itself, which one description cannot say. It is held to
// html/accordion.html like the rest.
import { createUniqueId, omit } from "solid-js";
import type { ComponentProps, JSX } from "@solidjs/web";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/accordion.css";
import "../../css/details.css";

/** One question of an Accordion. Any other key is an attribute of its `<details>`, such as `open`. */
export interface AccordionItem extends Omit<ComponentProps<"details">, "content" | "children"> {
  /** The line that is always shown and opens the rest: text, or anything Solid renders. */
  summary: JSX.Element;
  /** The content shown when the question is open: text, or anything Solid renders. */
  content: JSX.Element;
}

export type AccordionProps = Omit<ComponentProps<"div">, "children"> &
  (
    | {
        /** inert-ui: The questions, in place of children, each as `{ summary, content }`. Any other key, such as `open`, is an attribute of that question's `<details>`. */
        inItems: readonly AccordionItem[];
        /** inert-ui: Whether only one question can be open at a time. Works with `inItems`. */
        inExclusive?: boolean | undefined;
        children?: never;
      }
    | {
        inItems?: undefined;
        inExclusive?: undefined;
        /** The Details of the accordion, written by hand. */
        children?: JSX.Element;
      }
  );

/** inert-ui: A stack of Details with a line between them. Give `inItems` the questions, or write the Details inside it. Prints `<div class="in-accordion">`. */
export function Accordion(props: AccordionProps): JSX.Element {
  const rest = omit(props, "inItems", "inExclusive", "class", "children");
  // An id is not state. It only ties the questions together.
  const generatedId = `in-${createUniqueId()}`;
  const name = () => (props.inExclusive ? props.id || generatedId : undefined);
  const items = () => {
    const given = props.inItems;
    if (!given) return props.children;
    return given.map((item) => (
      <details
        name={name()}
        {...omit(item, "summary", "content", "class")}
        class={["in-details", item.class]}
      >
        <summary>{item.summary}</summary>
        <div class="in-details-content">{item.content}</div>
      </details>
    ));
  };
  return (
    <div {...rest} class={["in-accordion", props.class]}>
      {items()}
    </div>
  );
}
