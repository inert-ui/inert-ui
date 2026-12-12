// What the table in the hero states, read from the library where it can go stale.
import manifest from "inert-ui/package.json";
import tokens from "inert-ui/css/tokens.css?raw";
import { pages } from "../generate/pages.ts";
import { also, frameworks, type Mark } from "./frameworks.ts";

export const version: string = manifest.version;

export const variables = new Set([...tokens.matchAll(/^\s*(--in-[\w-]+):/gm)].map((m) => m[1]))
  .size;

/** A row is a label and its value: a line of text, or a list of marks. */
export const facts: [string, string | Mark[]][] = [
  ["Components", String(pages.length)],
  ["Frameworks", frameworks],
  ["Works with", also],
  ["Client JS", "0 kB by default"],
  [
    "Dependencies",
    String(Object.keys((manifest as { dependencies?: object }).dependencies ?? {}).length),
  ],
  ["CSS variables", String(variables)],
  ["Tested in", "Chromium, WebKit, Firefox"],
  ["Licence", "MIT"],
];
