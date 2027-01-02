// Renders a test page the way Vue renders a page on a server, and returns what
// each of its <test-case> elements holds.
import { type Component, createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { normalise } from "../unit/html.ts";

export async function cases(page: Component): Promise<Record<string, string>> {
  // Vue marks where a list of nodes begins and ends with comments, for
  // hydration. `normalise` takes every comment out.
  // It also ends a style with a semicolon, which says nothing.
  const html = (await renderToString(createSSRApp(page))).replaceAll(/(style="[^"]*);"/g, '$1"');
  return Object.fromEntries(
    [...html.matchAll(/<test-case name="([^"]+)">([\s\S]*?)<\/test-case>/g)].map(
      ([, name = "", body = ""]) => [name, normalise(body)],
    ),
  );
}

/** The id a Field wrote for its control: the one its label points at. */
export const fieldId = (html: string): string => /<label [^>]*for="([^"]+)"/.exec(html)?.[1] ?? "";

/** Puts the fixture's id where a Field made one up. */
export const withId = (html: string, id: string): string => html.replaceAll(fieldId(html), id);
