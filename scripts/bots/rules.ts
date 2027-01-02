// What the check bot looks for in a pull request. Everything here is a pure
// function over the list of changed files, so it is tested without GitHub
// (tests/unit/bots.test.ts) and can be run on a local diff.
//
// These are the rules of AGENTS.md that a diff can show. They are advice for
// the author and the reviewer: the unit tests and the linter remain the gate.

/** One file of a pull request, as GitHub's API lists it. */
export interface ChangedFile {
  filename: string;
  /** added, modified, removed, renamed… */
  status: string;
  /** The unified diff of the file. Missing for a binary or a very large file. */
  patch?: string;
}

export interface Pull {
  title: string;
  body: string;
}

/**
 * - fix: against a rule of the library. The author changes it.
 * - look: nothing wrong by itself, and the maintainer should read it.
 */
export type Level = "fix" | "look";

export interface Finding {
  level: Level;
  /** A short name, shown in bold. */
  rule: string;
  text: string;
  /** `file:line` for a finding about one line. */
  where?: string;
}

interface Added {
  line: number;
  text: string;
}

/** The lines a patch adds, with their line numbers in the new file. */
export function added(patch: string | undefined): Added[] {
  const lines: Added[] = [];
  let line = 0;
  for (const row of (patch ?? "").split("\n")) {
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(row);
    if (hunk) line = Number(hunk[1]);
    else if (row.startsWith("+") && !row.startsWith("+++"))
      lines.push({ line: line++, text: row.slice(1) });
    else if (!row.startsWith("-") && !row.startsWith("\\")) line++;
  }
  return lines;
}

interface LineRule {
  level: Level;
  rule: string;
  text: string;
  /** Which files it reads. */
  files: RegExp;
  /** What it finds in an added line. */
  finds: RegExp;
  /** The rule's own exceptions: what a file, by its name, may hold all the same. */
  allows?: Readonly<Record<string, RegExp>>;
}

/**
 * The one exception in rule 7. `inOpen` needs an effect, and each framework
 * keeps it in one file. There, and nowhere else, that framework's effect is
 * not against the rule. The file a Server Component gets instead has an error
 * that says "use client", which is a sentence and not a directive.
 */
const IN_OPEN: Readonly<Record<string, RegExp>> = {
  "generator/runtime/Opener.ts": /\buseEffect\b/g,
  "generator/runtime/follow.ts": /\bcreateEffect\b/g,
  "generator/svelte.ts": /\$effect\b/g,
  "generator/runtime/vue-opener.ts": /\b(watch|onMounted)\s*\(/g,
  "generator/runtime/Opener.server.ts": /["']use client["']/g,
};

/** The files of the Vue target. Its names for state are ordinary words, so they are looked for there only, and as calls. */
const VUE = /^generator\/(vue\.ts|composed\/vue\/.+\.ts|runtime\/(vnodes|vue-opener)\.ts)$/;

const LINE_RULES: readonly LineRule[] = [
  {
    level: "fix",
    rule: "No state in components",
    text: "A component holds no state, runs no effect and is never a client component. The browser owns the state (rule 7).",
    files: /^generator\/.+\.(ts|tsx|astro|svelte)$/,
    finds:
      /\b(useState|useReducer|useRef|useEffect|useLayoutEffect|useSyncExternalStore|createSignal|createStore|createEffect|onMount)\b|\$(state|effect|derived)\b|["']use client["']/,
    allows: IN_OPEN,
  },
  {
    level: "fix",
    rule: "No state in components",
    text: "A component holds no state, runs no effect and is never a client component. The browser owns the state (rule 7).",
    files: VUE,
    finds:
      /\b(ref|shallowRef|customRef|reactive|shallowReactive|computed|watch|watchEffect|watchPostEffect|watchSyncEffect|onBeforeMount|onMounted|onUpdated|onUnmounted|useModel|useTemplateRef)\s*\(/,
    allows: IN_OPEN,
  },
  {
    level: "look",
    rule: "The effect behind inOpen",
    text: "Rule 7 allows one effect: the one behind `inOpen`, and this is its file. It holds no state and is created only when the prop is passed. A second prop with an effect is a decision for the maintainer.",
    files: /^generator\/(runtime\/(Opener|follow|vue-opener)|svelte)\.ts$/,
    finds: /\b(useEffect|createEffect)\b|\$effect\b|\b(watch|onMounted)\s*\(/,
  },
  {
    level: "look",
    rule: "Context",
    text: "Context is allowed only where a framework gives no other way to pass attributes down (Solid, Svelte and Vue), and it never holds state. Say in the pull request why it is needed.",
    files: /^generator\/.+\.(ts|tsx|astro|svelte)$/,
    finds: /\b(createContext|useContext|setContext|getContext)\b|\b(provide|inject)\s*\(/,
  },
  {
    level: "fix",
    rule: "No script in the markup",
    text: "A fixture or a snippet has no `<script>` and no handler attributes. The component has to work with scripting disabled (rule 1).",
    files: /^(html|snippets)\/.+\.html$/,
    finds: /<script\b|\son[a-z]+\s*=/i,
  },
  {
    level: "fix",
    rule: "No !important",
    text: "Every selector has zero specificity, so a consumer's rule always wins. `!important` breaks that.",
    files: /^(css|themes)\/.+\.css$/,
    finds: /!important/,
  },
  {
    level: "look",
    rule: "ARIA role",
    text: "Do not claim a role the markup cannot fully honour without script (rule 9). This role comes with a keyboard model: check that the browser supplies all of it.",
    files: /^(html|snippets|generator)\/.+\.(html|ts|tsx|astro|svelte)$/,
    finds:
      /\brole=["'{]+["']?(menu|menuitem|menubar|tablist|tab|tabpanel|listbox|combobox|tree|treeitem|grid)\b/,
  },
  {
    level: "fix",
    rule: "No polyfills",
    text: "Supported means Baseline in current Chrome and Safari. Anything narrower is an enhancement with a working fallback, never a polyfill (rule 4).",
    files: /^(css|generator|components|html|snippets)\/|^package\.json$/,
    finds: /polyfill/i,
  },
  {
    level: "fix",
    rule: "No runtime dependencies",
    text: "The package ships with no dependencies. A framework is a peer dependency; a tool is a dev dependency.",
    files: /^package\.json$/,
    finds: /^\s*"dependencies"\s*:/,
  },
  {
    level: "look",
    rule: "Tokens",
    text: "A system token was added or changed. There are exactly 40, and a test counts them: a new one is a decision for the maintainer.",
    files: /^css\/tokens\.css$/,
    finds: /^\s*--in-[a-z0-9-]+\s*:/,
  },
  {
    level: "look",
    rule: "A skipped test or a retry",
    text: "A skip needs its reason beside it: what the engine lacks, and the fallback that is tested instead. A focused test or a retry hides a failure; fix the cause.",
    files: /^(tests\/|playwright.*\.config\.ts$|vitest\.config\.ts$)/,
    finds: /^\s*(test|it|describe)(\.\w+)*\.(skip|only|fixme)\(|\bretries\s*:\s*[1-9]/,
  },
];

interface FileRule {
  level: Level;
  rule: string;
  text: string;
  files: RegExp;
}

/** Findings that need only the name of a changed file. Listed once each. */
const FILE_RULES: readonly FileRule[] = [
  {
    level: "fix",
    rule: "Build output",
    text: "`generated/` and `dist/` are written by `pnpm generate` and `pnpm build`, and are not committed.",
    files: /^(generated|dist)\//,
  },
  {
    level: "look",
    rule: "A check changed",
    text: "This changes what the tests, the linter or the bots enforce. The maintainer reads it line by line.",
    files:
      /^(tests\/unit\/css-rules\.ts|components\/validate\.ts|eslint\.config\.ts|playwright.*\.config\.ts|vitest\.config\.ts|\.github\/|scripts\/bots\/)/,
  },
  {
    level: "look",
    rule: "The markup contract",
    text: "`html/` is the contract. Every framework's output, the snippet and the docs page move with this change.",
    files: /^html\//,
  },
  {
    level: "look",
    rule: "Consumer skills",
    text: "`skills/` ships in the package. Its examples are tested against the descriptions.",
    files: /^skills\//,
  },
  {
    level: "look",
    rule: "README",
    text: 'The top of the README, down to "At its core", is the maintainer\'s own text.',
    files: /^README\.md$/,
  },
  {
    level: "look",
    rule: "Dependencies",
    text: "`package.json` or the lockfile changed. Run `pnpm test:apps`: the apps install the packed library.",
    files: /^(package\.json|pnpm-lock\.yaml)$/,
  },
];

/** Whether the pull request's text says anything once the template's own lines are gone. */
function describes(body: string): boolean {
  const own = body
    .replace(/<!--[\s\S]*?-->/g, "")
    .split("\n")
    .filter((line) => !/^\s*(#+ .*|- \[[ x]\].*|)\s*$/.test(line));
  return own.join("").trim().length >= 20;
}

const hasPicture = (body: string): boolean =>
  /!\[[^\]]*\]\(|<img\b|user-attachments\/assets|\.(png|jpe?g|gif|webp)\b/i.test(body);

/** A description file that is a component's own, not the shared machinery. */
const isDescription = (file: string): boolean =>
  /^components\/[a-z-]+\.ts$/.test(file) &&
  !/\/(index|describe|validate|standards)\.ts$/.test(file);

/** Every finding for a pull request, the ones to fix first. */
export function findings(files: readonly ChangedFile[], pull: Pull): Finding[] {
  const found: Finding[] = [];
  const present = files.filter((f) => f.status !== "removed");
  const names = new Set(present.map((f) => f.filename));
  const any = (pattern: RegExp): boolean => present.some((f) => pattern.test(f.filename));

  for (const rule of LINE_RULES) {
    for (const file of present) {
      if (!rule.files.test(file.filename)) continue;
      const allowed = rule.allows?.[file.filename];
      const hit = added(file.patch).find((line) =>
        rule.finds.test(allowed ? line.text.replace(allowed, "") : line.text),
      );
      if (hit) {
        found.push({
          level: rule.level,
          rule: rule.rule,
          text: rule.text,
          where: `${file.filename}:${hit.line}`,
        });
      }
    }
  }

  for (const rule of FILE_RULES) {
    const file = present.find((f) => rule.files.test(f.filename));
    if (file)
      found.push({ level: rule.level, rule: rule.rule, text: rule.text, where: file.filename });
  }

  if (any(/^components\/.+\.ts$/) && !names.has("CHEATSHEET.md")) {
    found.push({
      level: "look",
      rule: "Cheatsheet",
      text: "A description changed and `CHEATSHEET.md` did not. If the API changed, run `pnpm generate` and commit it.",
    });
  }
  if (any(/^(css|themes|html)\//) && !hasPicture(pull.body)) {
    found.push({
      level: "look",
      rule: "Screenshots",
      text: "This changes how something looks. Attach screenshots in light and dark (`pnpm shots <name>` writes them to `out/shots/`).",
    });
  }
  if (!describes(pull.body)) {
    found.push({
      level: "look",
      rule: "Description",
      text: "Say what this does, what you verified and how, and what you assumed.",
    });
  }

  return found.sort((a, b) => Number(b.level === "fix") - Number(a.level === "fix"));
}

/** The files a new component needs, and whether the pull request touches each. */
export function componentChecklist(files: readonly ChangedFile[]): [string, boolean][] | undefined {
  const touched = (pattern: RegExp): boolean =>
    files.some((f) => f.status !== "removed" && pattern.test(f.filename));
  const isNew = files.some(
    (f) =>
      f.status === "added" && (isDescription(f.filename) || /^css\/[a-z-]+\.css$/.test(f.filename)),
  );
  if (!isNew) return undefined;
  return [
    ["Markup in `html/`", touched(/^html\//)],
    [
      "Stylesheet in `css/`, listed in `index.css` and `shadow.css`",
      touched(/^css\/index\.css$/) && touched(/^css\/shadow\.css$/),
    ],
    ["Browser test in `tests/browser/`", touched(/^tests\/browser\//)],
    ["Snippet in `snippets/`", touched(/^snippets\//)],
    ["Description in `components/`, listed in `index.ts`", touched(/^components\/index\.ts$/)],
    ["Contract test", touched(/^tests\/(unit\/react\.test\.tsx|solid\/|astro\/|svelte\/|vue\/)/)],
    ["`CHEATSHEET.md` regenerated", touched(/^CHEATSHEET\.md$/)],
    [
      "Docs page: `site/src/generate/pages.ts` and `site/src/written/components/`",
      touched(/^site\/src\/generate\/pages\.ts$/) && touched(/^site\/src\/written\/components\//),
    ],
    ["Used in the kitchen sink", touched(/^examples\/kitchen-sink\//)],
  ];
}

/** The area labels a pull request gets, from the paths it changes. */
export function labelsFor(
  files: readonly ChangedFile[],
  paths: Readonly<Record<string, readonly string[]>>,
): string[] {
  return Object.entries(paths)
    .filter(([, prefixes]) =>
      files.some((f) => prefixes.some((prefix) => f.filename.startsWith(prefix))),
    )
    .map(([label]) => label)
    .sort();
}

/** One check of the commit: a job of the ci workflow. */
export interface Check {
  name: string;
  /** queued, in_progress or completed. */
  status: string;
  /** success, failure, cancelled, skipped… Only once completed. */
  conclusion: string | null;
  url: string;
}

export type Ci = "none" | "running" | "passed" | "failed";

export function ciState(checks: readonly Check[]): Ci {
  if (!checks.length) return "none";
  if (checks.some((c) => c.status !== "completed")) return "running";
  const bad = checks.some((c) => !["success", "skipped", "neutral"].includes(c.conclusion ?? ""));
  return bad ? "failed" : "passed";
}

export const MARKER = "<!-- inert-ui-check -->";

export interface Report {
  /** `owner/name`. */
  repo: string;
  sha: string;
  findings: readonly Finding[];
  checklist: readonly [string, boolean][] | undefined;
  checks: readonly Check[];
  maintainer: string;
  /** Nothing to fix and the tests passed: a review is asked for. */
  ready: boolean;
}

/** The one comment the check bot keeps on a pull request. */
export function comment(report: Report): string {
  const fix = report.findings.filter((f) => f.level === "fix");
  const look = report.findings.filter((f) => f.level === "look");
  const ci = ciState(report.checks);
  const failed = report.checks.filter(
    (c) =>
      c.status === "completed" && !["success", "skipped", "neutral"].includes(c.conclusion ?? ""),
  );

  const rules = fix.length
    ? `❌ ${fix.length} to fix${look.length ? `, ${look.length} to look at` : ""}`
    : look.length
      ? `⚠️ ${look.length} to look at`
      : "✅ Nothing found";
  const tests = {
    none: "— Not started",
    running: "⏳ Running",
    passed: "✅ Passed",
    failed: `❌ Failed: ${failed.map((c) => `[${c.name}](${c.url})`).join(", ")}`,
  }[ci];
  const review = report.ready
    ? `Requested from @${report.maintainer}`
    : fix.length
      ? "After the fixes above"
      : ci === "passed"
        ? `With @${report.maintainer}`
        : "When the tests are green";

  const item = (f: Finding): string =>
    `- **${f.rule}**${f.where ? ` (\`${f.where}\`)` : ""}: ${f.text}`;
  const section = (title: string, list: readonly Finding[]): string[] =>
    list.length ? [`### ${title}`, "", ...list.map(item), ""] : [];

  return [
    MARKER,
    "## inert-ui check",
    "",
    "| | |",
    "|---|---|",
    `| Rules | ${rules} |`,
    `| Tests | ${tests} |`,
    `| Review | ${review} |`,
    "",
    ...section("To fix", fix),
    ...section("To look at", look),
    ...(report.checklist
      ? [
          "### A new component",
          "",
          "| It needs | In this pull request |",
          "|---|---|",
          ...report.checklist.map(([what, there]) => `| ${what} | ${there ? "✅" : "—"} |`),
          "",
          "The steps are in `.agents/skills/inert-ui-component/SKILL.md`.",
          "",
        ]
      : []),
    `<sub>Checked ${report.sha.slice(0, 7)} against the rules in [AGENTS.md](https://github.com/${report.repo}/blob/HEAD/AGENTS.md). Rewritten on every push. It reads the diff only and runs nothing from the pull request.</sub>`,
  ].join("\n");
}

/** Long enough for a review, short enough that nobody can flood a thread. */
const LIMIT = 12_000;

/** What a model wrote, cut to a length a thread can take. */
export const clip = (text: string): string =>
  text.length > LIMIT
    ? `${text.slice(0, LIMIT)}\n\n_Cut here: the rest was too long to post._`
    : text;

/**
 * What a model wrote, with its mentions made silent. A mention notifies a
 * person, and a diff or an issue must not be able to talk the model into that.
 * Only the names in `allowed` (lower case) keep theirs.
 */
export const quiet = (text: string, allowed: readonly string[]): string =>
  text.replace(/@([a-z\d][a-z\d-]{0,38})/gi, (all, name: string) =>
    allowed.includes(name.toLowerCase()) ? all : `@\u200b${name}`,
  );

/**
 * What a model wrote, with anything shaped like a key or a token taken out.
 * The model can read files, so a diff or an issue could talk it into copying
 * a secret into its answer. This is the last thing between that and a public
 * comment.
 */
export const scrub = (text: string): string =>
  text.replace(
    /\bsk-ant-[\w-]{16,}|\bgh[pousr]_[A-Za-z\d]{30,}|\bgithub_pat_\w{30,}|\bnpm_[A-Za-z\d]{30,}/g,
    "[removed: this looked like a key]",
  );

/** A comment on an issue or a pull request, as GitHub's API lists it. */
export interface PostedComment {
  id: number;
  body?: string;
  user?: { login: string } | null;
}

/** The login a workflow's own token posts under. */
export const BOT = "github-actions[bot]";

/**
 * The comment a bot keeps and rewrites: the one that starts with its marker
 * and that the bot wrote. Anyone can type a marker, so the marker alone is
 * not enough: the bot would rewrite a stranger's comment under their name.
 */
export const own = (
  comments: readonly PostedComment[],
  marker: string,
): PostedComment | undefined =>
  comments.find((c) => c.user?.login === BOT && c.body?.startsWith(marker));
