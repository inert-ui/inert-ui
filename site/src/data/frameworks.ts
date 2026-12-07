// Where the library runs, each with its mark. The marks are the files of the
// simple-icons package, read at build and printed into the page, so no page
// asks another host for one.
import astro from "simple-icons/icons/astro.svg?raw";
import html from "simple-icons/icons/html5.svg?raw";
import htmx from "simple-icons/icons/htmx.svg?raw";
import react from "simple-icons/icons/react.svg?raw";
import solid from "simple-icons/icons/solid.svg?raw";
import svelte from "simple-icons/icons/svelte.svg?raw";
import webComponents from "simple-icons/icons/webcomponentsdotorg.svg?raw";

export interface Mark {
  name: string;
  /** The mark as SVG, drawn in the colour of the text around it. */
  icon: string;
  /** Where the docs say how it is used. */
  href: string;
}

/**
 * A mark is always printed beside its name, so it is decoration: the file's
 * own title and role would say the name twice.
 */
const bare = (svg: string): string =>
  svg.replace(/<title>[^<]*<\/title>/, "").replace(' role="img"', "");

/** The frameworks the library has components for. */
export const frameworks: Mark[] = [
  { name: "React", icon: bare(react), href: "/docs/frameworks/#react" },
  { name: "Solid", icon: bare(solid), href: "/docs/frameworks/#solid" },
  { name: "Astro", icon: bare(astro), href: "/docs/frameworks/#astro" },
  { name: "Svelte", icon: bare(svelte), href: "/docs/frameworks/#svelte" },
];

/** What it works with as plain HTML and one stylesheet. */
export const also: Mark[] = [
  { name: "Web components", icon: bare(webComponents), href: "/docs/frameworks/#web-components" },
  { name: "htmx", icon: bare(htmx), href: "/docs/frameworks/#htmx" },
  { name: "Plain HTML", icon: bare(html), href: "/docs/frameworks/#plain-html" },
];
