// Compares markup, not strings: attribute order, quoting of boolean attributes,
// whitespace around tags and the entities a renderer chooses do not matter.
// A space between text and an opening tag is kept: "Pro <small>" is content.
import fs from "node:fs";
import path from "node:path";
import { htmlDir } from "../../scripts/paths.ts";

const TAG = /<([a-z][\w-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*\/?>/g;
const ATTRIBUTE = /([^\s=]+)(?:="([^"]*)")?/g;

export function normalise(html: string): string {
  return (
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/&#x27;|&#39;/g, "'")
      .replace(TAG, (_match, tag: string, attributes: string) => {
        const list = [...attributes.matchAll(ATTRIBUTE)]
          .map(([, name = "", value]) =>
            value ? `${name.toLowerCase()}="${value}"` : name.toLowerCase(),
          )
          .sort();
        return `<${[tag, ...list].join(" ")}>`;
      })
      .replace(/\s+/g, " ")
      // Whitespace at the start or end of an element's content is how the markup
      // was laid out on the page, not part of it.
      .replace(/> /g, ">")
      .replace(/ <\//g, "</")
      .trim()
  );
}

/** A fixture from html/, normalised. */
export const fixture = (name: string): string =>
  normalise(fs.readFileSync(path.join(htmlDir, `${name}.html`), "utf8"));
