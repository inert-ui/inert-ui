// htmx, typed. Copy this file into an Astro project and `hx-` attributes are
// checked on every element and every inert-ui component: the editor completes
// the names, and a value htmx would ignore is an error from `astro check`.
//
// TypeScript lets any attribute with a hyphen through, so a misspelt name is
// not an error. ATTRIBUTES is the whole list, and a test reads it to find one.
// Written against htmx 2.0, from https://htmx.org/reference/.

export const ATTRIBUTES = [
  "hx-get",
  "hx-post",
  "hx-put",
  "hx-patch",
  "hx-delete",
  "hx-trigger",
  "hx-target",
  "hx-swap",
  "hx-swap-oob",
  "hx-select",
  "hx-select-oob",
  "hx-partial",
  "hx-push-url",
  "hx-replace-url",
  "hx-vals",
  "hx-boost",
  "hx-confirm",
  "hx-disable",
  "hx-disabled-elt",
  "hx-disinherit",
  "hx-inherit",
  "hx-encoding",
  "hx-ext",
  "hx-headers",
  "hx-history",
  "hx-history-elt",
  "hx-include",
  "hx-indicator",
  "hx-params",
  "hx-preserve",
  "hx-prompt",
  "hx-request",
  "hx-sync",
  "hx-validate",
] as const;

type Attribute = (typeof ATTRIBUTES)[number];

/** How an answer is put into the page. */
export type Swap =
  | "innerHTML"
  | "outerHTML"
  | "textContent"
  | "beforebegin"
  | "afterbegin"
  | "beforeend"
  | "afterend"
  | "delete"
  | "none";

type Flag = "true" | "false";

/** An attribute that is left out when its value is null or undefined, as in any Astro template. */
type Maybe<Value> = Value | null | undefined;

/** The attributes whose value is one of a few words. The rest take any text. */
interface Checked {
  /** A way to swap, then its modifiers: `"outerHTML"`, `"innerHTML swap:200ms"`. */
  "hx-swap"?: Maybe<Swap | `${Swap} ${string}`>;
  /** `"true"`, a way to swap, or a way and a selector: `"beforeend:#log"`. */
  "hx-swap-oob"?: Maybe<"true" | Swap | `${Swap}:${string}`>;
  "hx-boost"?: Maybe<Flag>;
  "hx-preserve"?: Maybe<Flag>;
  "hx-validate"?: Maybe<Flag>;
  "hx-history"?: Maybe<"false">;
  "hx-encoding"?: Maybe<"multipart/form-data">;
}

type Attributes = Checked & Partial<Record<Exclude<Attribute, keyof Checked>, Maybe<string>>>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- Astro keeps its attribute types in this namespace.
  namespace astroHTML.JSX {
    interface HTMLAttributes extends Attributes {
      /** Script for an event, such as `hx-on:saved="this.close()"`. */
      [on: `hx-on:${string}`]: Maybe<string>;
    }
  }
}

// The server's half: what a request says about htmx, and what an answer tells it.

/** Whether htmx made this request. A plain form or link did not. */
export const viaHtmx = (request: Request): boolean => request.headers.has("HX-Request");

/**
 * Whether htmx will put the answer to this request in the element with this
 * id. A part uses it to put `autofocus` where focus belongs after the swap.
 */
export const into = (request: Request, id: string): boolean =>
  request.headers.get("HX-Target") === id;

/** The events this app's server sends. Each part of a page that shows the data listens for one. */
export type Signal = "subscribers-changed" | "messages-changed";

/** What an answer can tell htmx, beyond its HTML. Each is a response header. */
export interface Tell {
  /** Events to send on the page once the answer is in. */
  trigger?: Signal | Signal[];
  /** Put the answer somewhere else than the request asked: a CSS selector. */
  retarget?: string;
  /** Take another part of the answer than the request asked: a CSS selector. */
  reselect?: string;
  /** Swap it another way than the request asked. */
  reswap?: Swap;
}

const HEADERS = {
  trigger: "HX-Trigger",
  retarget: "HX-Retarget",
  reselect: "HX-Reselect",
  reswap: "HX-Reswap",
} as const satisfies Record<keyof Tell, string>;

/** Sets the headers on an answer: `tell(Astro.response, { trigger: "subscribers-changed" })`. */
export function tell(response: { headers: Headers }, what: Tell): void {
  for (const key of Object.keys(what) as (keyof Tell)[]) {
    const value = what[key];
    if (value !== undefined) response.headers.set(HEADERS[key], [value].flat().join(", "));
  }
}
