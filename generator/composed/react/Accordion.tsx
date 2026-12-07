// Part of inert-ui. Written by hand, once per framework: with `inItems` it
// prints its Details itself, which one description cannot say. It is held to
// html/accordion.html like the rest.
import { useId } from "react";
import type { ComponentProps, Key, ReactElement, ReactNode } from "react";
import "../../css/tokens.css";
import "../../css/base.css";
import "../../css/accordion.css";
import "../../css/details.css";

/** One question of an Accordion. Any other key is an attribute of its `<details>`, such as `open`. `key` is React's, not printed. */
export interface AccordionItem extends Omit<ComponentProps<"details">, "content" | "children"> {
  /** The line that is always shown and opens the rest: text, or anything React renders. */
  summary: ReactNode;
  /** The content shown when the question is open: text, or anything React renders. */
  content: ReactNode;
  key?: Key | undefined;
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
        children?: ReactNode;
      }
  );

/** inert-ui: A stack of Details with a line between them. Give `inItems` the questions, or write the Details inside it. Prints `<div class="in-accordion">`. */
export function Accordion({
  inItems,
  inExclusive,
  className,
  children,
  ...rest
}: AccordionProps): ReactElement {
  // An id is not state: this stays a Server Component.
  const generatedId = useId();
  const name = inExclusive ? (rest.id ?? generatedId) : undefined;
  return (
    <div {...rest} className={className ? "in-accordion " + className : "in-accordion"}>
      {inItems
        ? inItems.map(({ summary, content, key, className: own, ...attrs }, index) => (
            <details
              key={key ?? index}
              name={name}
              {...attrs}
              className={own ? "in-details " + own : "in-details"}
            >
              <summary>{summary}</summary>
              <div className="in-details-content">{content}</div>
            </details>
          ))
        : children}
    </div>
  );
}
