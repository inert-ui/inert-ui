// The scout's data: what changed in the web platform that bears on this
// library, read from the web-features project (the data behind Baseline):
// what could carry a new component, and what touches the components that
// exist. Prints Markdown. It needs the network and no key.
//
//   node scripts/scout.ts                    the last 16 days
//   node scripts/scout.ts --since 2026-11-01
//   node scripts/scout.ts --data data.json   a saved copy of web-features' data.json
//
// The support rule (docs/platform.md) is narrower than Baseline on one side
// and wider on the other: a feature counts when it ships in current Chrome
// and Safari, with or without Firefox. So this reads the browsers' release
// dates and does not rely on the Baseline flag alone.
import fs from "node:fs";
import path from "node:path";
import { root } from "./paths.ts";
import { LIMITS, WATCH, type Standing } from "./scout-watch.ts";

type Support = Partial<Record<string, string>>;

interface Feature {
  kind?: string;
  name?: string;
  compat_features?: string[];
  status?: {
    baseline: "high" | "low" | false;
    baseline_low_date?: string;
    support: Support;
    by_compat_key?: Record<string, { support: Support }>;
  };
}

interface Data {
  browsers: Record<string, { releases: { version: string; date: string }[] }>;
  features: Record<string, Feature>;
}

const SOURCES = [
  "https://unpkg.com/web-features/data.json",
  "https://cdn.jsdelivr.net/npm/web-features/data.json",
];

function option(name: string): string | undefined {
  const at = process.argv.indexOf(`--${name}`);
  return at < 0 ? undefined : process.argv[at + 1];
}

async function load(): Promise<Data> {
  const file = option("data");
  if (file) return JSON.parse(fs.readFileSync(file, "utf8")) as Data;
  for (const source of SOURCES) {
    try {
      const response = await fetch(source, { headers: { "user-agent": "inert-ui scout" } });
      if (response.ok) return (await response.json()) as Data;
    } catch {
      // Try the next one.
    }
  }
  throw new Error(`web-features could not be read from ${SOURCES.join(" or ")}`);
}

const day = 24 * 60 * 60 * 1000;
const today = new Date().toISOString().slice(0, 10);
const since = option("since") ?? new Date(Date.now() - 16 * day).toISOString().slice(0, 10);
const data = await load();

/** The day a browser version was released, or nothing if the data does not say. */
function released(browser: string, version: string | undefined): string | undefined {
  if (!version) return undefined;
  const wanted = version.replace(/^≤/, "");
  return data.browsers[browser]?.releases.find((r) => r.version === wanted)?.date;
}

/** The day a feature was in both Chrome and Safari: the later of the two releases. */
function usable(feature: Feature): string | undefined {
  const support = feature.status?.support ?? {};
  const chrome = released("chrome", support.chrome);
  const safari = released("safari", support.safari);
  if (!chrome || !safari) return undefined;
  return chrome > safari ? chrome : safari;
}

const versions = (feature: Feature): string => {
  const support = feature.status?.support ?? {};
  return ["chrome", "safari", "firefox"]
    .map(
      (browser) =>
        `${browser[0]?.toUpperCase() ?? ""}${browser.slice(1)} ${support[browser] ?? "no"}`,
    )
    .join(", ");
};

/** HTML and CSS only: what a library with no script can build on. */
const isMarkupOrStyle = (feature: Feature): boolean =>
  (feature.compat_features ?? []).some((key) => key.startsWith("html.") || key.startsWith("css."));

const title = (id: string, feature: Feature): string =>
  `**${feature.name ?? id}** (\`${id}\`): ${versions(feature)}`;

const lines: string[] = [`## Platform data since ${since}`, ""];

// 1. What the library watches, where the data no longer agrees with it.
const moved: string[] = [];
const expected: Record<Standing, boolean> = { supported: true, enhancement: false, watch: false };
for (const [id, watched] of Object.entries(WATCH)) {
  const feature = data.features[id];
  if (!feature?.status) {
    moved.push(
      `- \`${id}\` is no longer a feature in web-features. Find its new id. (${watched.for})`,
    );
    continue;
  }
  const date = usable(feature);
  if (Boolean(date) === expected[watched.standing]) continue;
  moved.push(
    date
      ? `- ${title(id, feature)}. In Chrome and Safari since ${date}; listed here as "${watched.standing}". It can be promoted. (${watched.for})`
      : `- ${title(id, feature)}. Listed here as "supported", and the data does not show it in both Chrome and Safari. Check. (${watched.for})`,
  );
}
lines.push(
  "### Watched features that moved",
  "",
  ...(moved.length
    ? moved
    : ["None. Every row of `scripts/scout-watch.ts` still agrees with the data."]),
  "",
);

// 2. HTML and CSS that now meet the support rule.
const features = Object.entries(data.features).filter(
  ([, feature]) => feature.kind === undefined || feature.kind === "feature",
);
const fresh = features
  .map(([id, feature]) => ({ id, feature, date: usable(feature) }))
  .filter(({ feature, date }) => date !== undefined && date >= since && isMarkupOrStyle(feature))
  .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));
lines.push(
  "### Newly in Chrome and Safari",
  "",
  "HTML and CSS features whose later release of the two falls in this period. These now meet the support rule.",
  "",
  ...(fresh.length
    ? fresh.map(
        ({ id, feature, date }) =>
          `- ${date ?? ""} ${title(id, feature)}${id in WATCH ? " (watched)" : ""}`,
      )
    : ["None."]),
  "",
);

// 3. Baseline, which also needs Firefox: the fallback is no longer needed there.
const baseline = features
  .filter(
    ([, feature]) =>
      (feature.status?.baseline_low_date ?? "").replace(/^≤/, "") >= since &&
      isMarkupOrStyle(feature),
  )
  .sort(([, a], [, b]) =>
    (a.status?.baseline_low_date ?? "").localeCompare(b.status?.baseline_low_date ?? ""),
  );
lines.push(
  "### Newly Baseline",
  "",
  "In Firefox too. `css/use-baseline` in `eslint.config.ts` will accept these once `@eslint/css` has the data.",
  "",
  ...(baseline.length
    ? baseline.map(
        ([id, feature]) =>
          `- ${feature.status?.baseline_low_date ?? ""} ${title(id, feature)}${id in WATCH ? " (watched)" : ""}`,
      )
    : ["None."]),
  "",
);

// 4. The components that exist: what shipped under them. A component stands on
// what its snippet prints and on what the stylesheets use, so a feature that
// shipped in Chrome or in Safari and touches either is listed. One browser is
// enough here: with a fallback it can be an enhancement. A feature that names
// a limit of scripts/scout-watch.ts is listed too.

const under = (key: string, base: string): boolean => key === base || key.startsWith(`${base}.`);

/** The compat keys of what markup prints: its elements, their attributes, and the types of its inputs. */
function printed(markup: string): string[] {
  const keys = new Set<string>();
  for (const [, tag = "", attrs = ""] of markup.matchAll(/<([a-z][a-z0-9-]*)([^<>]*)>/g)) {
    keys.add(`html.elements.${tag}`);
    for (const [, name = "", value = ""] of attrs.matchAll(/\s([a-z][a-z-]*)(?:="([^"]*)")?/g)) {
      keys.add(`html.global_attributes.${name}`);
      if (tag === "input" && name === "type") keys.add(`html.elements.input.type_${value}`);
    }
  }
  return [...keys];
}

/** The compat keys of what a stylesheet uses: its properties, its pseudo-classes and elements, its at-rules. */
function styled(css: string): string[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const keys = new Set<string>();
  for (const [, name = ""] of text.matchAll(/[;{]\s*([a-z][a-z-]*)\s*:/g)) {
    keys.add(`css.properties.${name}`);
  }
  for (const [, name = ""] of text.matchAll(/::?([a-z][a-z-]*)/g))
    keys.add(`css.selectors.${name}`);
  for (const [, name = ""] of text.matchAll(/@([a-z][a-z-]*)/g)) keys.add(`css.at-rules.${name}`);
  return [...keys];
}

/** Whether a compat key is of something in the list. A change to one type of input is not one to another. */
function touches(key: string, bases: string[]): boolean {
  const types = "html.elements.input.type_";
  if (key.startsWith(types)) return bases.some((b) => b.startsWith(types) && under(key, b));
  return bases.some((b) => under(key, b));
}

const folder = (name: string, skip: string[] = []): { name: string; text: string }[] =>
  fs
    .readdirSync(path.join(root, name))
    .filter((file) => !skip.includes(file))
    .sort()
    .map((file) => ({ name: file, text: fs.readFileSync(path.join(root, name, file), "utf8") }));

const snippets = folder("snippets").map(({ name, text }) => ({
  name: name.replace(/\.html$/, ""),
  keys: printed(text),
}));
// index.css and shadow.css only import the others.
const sheets = folder("css", ["index.css", "shadow.css"]).map(({ name, text }) => ({
  name: `css/${name}`,
  keys: styled(text),
}));

/** The HTML and CSS of a feature that came to Chrome or to Safari in this period. */
function arrived(feature: Feature): { key: string; date: string; where: string }[] {
  return Object.entries(feature.status?.by_compat_key ?? {}).flatMap(([key, { support }]) =>
    key.startsWith("html.") || key.startsWith("css.")
      ? (["chrome", "safari"] as const).flatMap((browser) => {
          const date = released(browser, support[browser]);
          return date && date >= since && date <= today
            ? [
                {
                  key,
                  date,
                  where: `${browser === "chrome" ? "Chrome" : "Safari"} ${support[browser] ?? ""}`,
                },
              ]
            : [];
        })
      : [],
  );
}

const mentions = (text: string, word: string): boolean =>
  new RegExp(`(^|[^a-z])${word}([^a-z]|$)`, "i").test(text);

const names = (list: string[], most = 8): string =>
  list.length > most
    ? `${list.slice(0, most).join(", ")} and ${String(list.length - most)} more`
    : list.join(", ");

const polish: string[] = [];
for (const [id, feature] of features) {
  const news = arrived(feature);
  if (!news.length) continue;
  const keys = news.map((n) => n.key);
  const prints = snippets
    .filter((s) => keys.some((key) => touches(key, s.keys)))
    .map((s) => s.name);
  const styles = sheets.filter((s) => keys.some((key) => touches(key, s.keys))).map((s) => s.name);
  const about = `${id} ${feature.name ?? ""}`;
  const limits = LIMITS.filter((l) => l.words.some((word) => mentions(about, word))).map(
    (l) => l.component,
  );
  if (!prints.length && !styles.length && !limits.length) continue;
  const first = news.map((n) => n.date).sort()[0] ?? "";
  polish.push(
    `- ${first} ${title(id, feature)}. New in ${[...new Set(news.map((n) => n.where))].join(" and ")}.`,
    ...(prints.length ? [`  - In the markup of: ${names(prints)}`] : []),
    ...(styles.length ? [`  - In the styles of: ${names(styles.map((s) => `\`${s}\``))}`] : []),
    ...(limits.length ? [`  - Names a limit of: ${limits.join("; ")}`] : []),
  );
}
lines.push(
  "### Existing components",
  "",
  "HTML and CSS that came to Chrome or to Safari in this period and touch what a component already prints or is styled with, or name one of the limits in `scripts/scout-watch.ts`. One browser is enough to be listed.",
  "",
  ...(polish.length ? polish : ["None."]),
  "",
);

console.log(lines.join("\n"));
