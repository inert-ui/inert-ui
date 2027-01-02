// What a search engine and a link preview read from a page's head. Starlight
// writes the head; this changes it, page by page: a title that says what the
// page is for, a picture, and the page described as data (JSON-LD).
import { defineRouteMiddleware, type StarlightRouteData } from "@astrojs/starlight/route-data";
// The two files every page is drawn with: Latin letters of the text face and of
// the mono face. The stylesheet names the same files, so these are their addresses.
import text from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import mono from "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url";
import { footer, search, site } from "./data/copy.ts";
import { version } from "./data/facts.ts";
import { frameworks } from "./data/frameworks.ts";
import { questions } from "./data/questions.ts";
import { plain } from "./generate/plain.ts";

type Head = StarlightRouteData["head"];

const list = new Intl.ListFormat("en-GB");
const names = frameworks.map((mark) => mark.name);
/** "React, Solid, Astro, Svelte and Vue", and the same with plain HTML at its end. */
const inFrameworks = list.format(names);
const everywhere = list.format([...names, search.plain]);

/** The page's address: `id` is "" for the home page and "docs/styling" for a page. */
const address = (id: string): string => `${site.home}/${id ? `${id}/` : ""}`;

function title(head: Head, text: string): void {
  const tag = head.find((entry) => entry.tag === "title");
  if (tag) tag.content = text;
}

function meta(head: Head, key: "name" | "property", name: string, content: string): void {
  const tag = head.find((entry) => entry.tag === "meta" && entry.attrs?.[key] === name);
  if (tag) tag.attrs = { ...tag.attrs, content };
  else head.push({ tag: "meta", attrs: { [key]: name, content } });
}

/** JSON-LD is read as data, never run. `<` is escaped so that no text in it can end the element. */
function data(head: Head, graph: object[]): void {
  head.push({
    tag: "script",
    attrs: { type: "application/ld+json" },
    content: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll(
      "<",
      String.raw`<`,
    ),
  });
}

const website = { "@id": `${site.home}/#website` };
const software = { "@id": `${site.home}/#software` };

/** The site and the library, on the home page. Other pages point at them. */
const home = (): object[] => [
  {
    "@type": "WebSite",
    ...website,
    name: site.name,
    url: address(""),
    description: search.description,
    inLanguage: "en",
  },
  {
    "@type": "SoftwareSourceCode",
    ...software,
    name: site.name,
    description: search.description,
    url: address(""),
    codeRepository: site.repository,
    programmingLanguage: search.languages,
    license: search.licence,
    version,
    author: { "@type": "Person", name: footer.owner.text, url: footer.owner.href },
  },
];

/** A docs page: where it is in the site, and what it is. */
function page(id: string, name: string, description: string): object[] {
  const parts = id.split("/");
  const above = parts
    .slice(0, -1)
    .map((_, i) => parts.slice(0, i + 1).join("/"))
    .filter((path) => path in search.trail);
  const trail = [
    { name: site.name, item: address("") },
    ...above.map((path) => ({ name: search.trail[path], item: address(path) })),
    { name, item: address(id) },
  ];
  return [
    {
      "@type": "BreadcrumbList",
      itemListElement: trail.map((step, i) => ({ "@type": "ListItem", position: i + 1, ...step })),
    },
    {
      "@type": "TechArticle",
      headline: name,
      description,
      url: address(id),
      inLanguage: "en",
      isPartOf: website,
      about: software,
    },
  ];
}

/** The FAQ's questions and answers, as a search engine reads them. */
const answers = (): object => ({
  "@type": "FAQPage",
  mainEntity: questions.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: plain(answer) },
  })),
});

/**
 * The typefaces are asked for with the page, before the stylesheet has been
 * read. They are then there for the first paint, and the page is not drawn in
 * a fallback face and drawn again, which showed most in the top bar.
 */
function faces(head: Head): void {
  for (const href of [text, mono]) {
    head.push({
      tag: "link",
      attrs: { rel: "preload", as: "font", type: "font/woff2", href, crossorigin: "anonymous" },
    });
  }
}

export const onRequest = defineRouteMiddleware((context) => {
  const { head, id, entry } = context.locals.starlightRoute;
  faces(head);
  const component = /^docs\/components\/[^/]+$/.test(id);
  const shown = entry.data.title;
  let description = entry.data.description ?? search.description;

  if (id === "") {
    description = search.description;
    title(head, search.title);
    meta(head, "property", "og:title", search.title);
    meta(head, "property", "og:type", "website");
  } else if (component) {
    description = `${description} ${search.everyComponent(everywhere)}`;
    const text = search.component(shown, inFrameworks);
    title(head, `${text} | ${site.name}`);
    meta(head, "property", "og:title", text);
  }
  meta(head, "name", "description", description);
  meta(head, "property", "og:description", description);

  meta(head, "property", "og:image", `${site.home}${search.image.path}`);
  meta(head, "property", "og:image:width", String(search.image.width));
  meta(head, "property", "og:image:height", String(search.image.height));
  meta(head, "property", "og:image:alt", search.image.alt);

  // The page that says a page is missing describes nothing.
  if (id === "") data(head, home());
  else if (id === "docs/faq") data(head, [...page(id, shown, description), answers()]);
  else if (id !== "404") data(head, page(id, shown, description));
});
