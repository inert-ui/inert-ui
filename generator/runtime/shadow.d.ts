// Part of inert-ui. The build copies this file into the package.

/** Every component's rules, and none of the 40 variables. `undefined` on a server. */
export declare const sheet: CSSStyleSheet | undefined;

/**
 * The 40 variables, set on the component's own element (`:host`). For a page
 * that does not load inert-ui itself. `undefined` on a server.
 */
export declare const tokens: CSSStyleSheet | undefined;

/** The text of `sheet`, for a `<style>` printed on a server. */
export declare const css: string;

/** The text of `tokens`. */
export declare const tokensCss: string;

/**
 * Gives a shadow root the library's rules.
 *
 * With inert-ui's stylesheet on the page, that is all: the variables and any
 * theme are inherited. On a page without it, pass `{ tokens: true }` and the
 * variables are set on the component's own element.
 */
export declare function adopt(root: ShadowRoot, options?: { tokens?: boolean }): void;
