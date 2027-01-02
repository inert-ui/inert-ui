// The check bot's rules, held to the cases they were written for. The bot
// reads a diff and nothing else, so a diff is all a test needs.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import {
  BOT,
  MARKER,
  added,
  ciState,
  clip,
  comment,
  componentChecklist,
  findings,
  labelsFor,
  own,
  quiet,
  scrub,
  type ChangedFile,
} from "../../scripts/bots/rules.ts";
import { root } from "../../scripts/paths.ts";

const file = (filename: string, lines: string[] = [], status = "modified"): ChangedFile => ({
  filename,
  status,
  patch: `@@ -1,2 +10,${lines.length + 2} @@\n context\n${lines.map((l) => `+${l}`).join("\n")}\n context`,
});

const body = "Adds a Meter. Checked in Chromium and WebKit with scripting off.";
const rules = (files: ChangedFile[], text = body): string[] =>
  findings(files, { title: "A change", body: text }).map((f) => `${f.level}: ${f.rule}`);

test("added lines carry their line numbers in the new file", () => {
  const patch = "@@ -1,3 +5,4 @@\n one\n-two\n+2\n+2b\n three\n@@ -20,1 +30,2 @@\n x\n+y";
  expect(added(patch)).toEqual([
    { line: 6, text: "2" },
    { line: 7, text: "2b" },
    { line: 31, text: "y" },
  ]);
  expect(added(undefined)).toEqual([]);
});

test("state, effects and client components are found in the generator", () => {
  expect(
    rules([
      file("generator/composed/react/Tabs.tsx", ["const [open, setOpen] = useState(false);"]),
    ]),
  ).toContain("fix: No state in components");
  expect(rules([file("generator/composed/react/Tabs.tsx", ['"use client";'])])).toContain(
    "fix: No state in components",
  );
  expect(
    rules([file("generator/composed/svelte/Tabs.svelte", ["let open = $state(false);"])]),
  ).toContain("fix: No state in components");
  expect(
    rules([file("generator/composed/solid/Tabs.tsx", ["const [open] = createSignal(false);"])]),
  ).toContain("fix: No state in components");
  // Vue's names for state are ordinary words, so they are found as calls, in Vue's files.
  expect(rules([file("generator/composed/vue/Tabs.ts", ["const open = ref(false);"])])).toContain(
    "fix: No state in components",
  );
  expect(rules([file("generator/vue.ts", ['"watch(() => props.inOpen, follow);",'])])).toContain(
    "fix: No state in components",
  );
  expect(rules([file("generator/composed/vue/Calendar.ts", ["href: href(to),"])])).toEqual([]);
  expect(rules([file("generator/composed/vue/Tabs.ts", ["const id = useId();"])])).toEqual([]);
  // An id is not state, and an app may hold all the state it likes.
  expect(rules([file("generator/composed/react/Tabs.tsx", ["const id = useId();"])])).toEqual([]);
  expect(
    rules([file("examples/kitchen-sink/app/add-form.tsx", ["const [x] = useState(0);"])]),
  ).toEqual([]);
});

test("the effect behind inOpen is allowed in its one file per framework, and only there", () => {
  // The lines as they are in the files today.
  const lines = (name: string, has: string): ChangedFile =>
    file(
      name,
      fs
        .readFileSync(path.join(root, name), "utf8")
        .split("\n")
        .filter((line) => line.includes(has)),
    );
  const effects = [
    lines("generator/runtime/Opener.ts", "useEffect"),
    lines("generator/runtime/follow.ts", "createEffect"),
    lines("generator/svelte.ts", "$effect"),
    lines("generator/runtime/vue-opener.ts", "onMounted(follow)"),
    lines("generator/runtime/vue-opener.ts", "watch(()"),
  ];
  for (const effect of effects) {
    expect(added(effect.patch).length, effect.filename).toBeGreaterThan(0);
    expect(rules([effect]), effect.filename).toEqual(["look: The effect behind inOpen"]);
  }
  // The error a Server Component gets says "use client". It is not one.
  const said = lines("generator/runtime/Opener.server.ts", "use client");
  expect(added(said.patch).length).toBeGreaterThan(0);
  expect(rules([said])).toEqual([]);

  // The exception is that framework's effect. Anything else is still to fix.
  const fix = "fix: No state in components";
  const opener = (line: string): string[] => rules([file("generator/runtime/Opener.ts", [line])]);
  expect(opener("const [open, setOpen] = useState(false);")).toContain(fix);
  expect(opener('import { useEffect, useState } from "react";')).toContain(fix);
  expect(opener('"use client";')).toContain(fix);
  expect(opener("createEffect(() => {});")).toContain(fix);
  expect(rules([file("generator/runtime/follow.ts", ["onMount(() => {});"])])).toContain(fix);
  expect(rules([file("generator/svelte.ts", ['"let open = $state(false);",'])])).toContain(fix);
  expect(rules([file("generator/runtime/Opener.server.ts", ["useEffect(() => {});"])])).toContain(
    fix,
  );
  expect(rules([file("generator/runtime/vue-opener.ts", ["const open = ref(false);"])])).toContain(
    fix,
  );
  // And the same effect in any other file is a second one.
  expect(rules([file("generator/composed/react/Popover.tsx", ["useEffect(() => {});"])])).toEqual([
    fix,
  ]);
  expect(rules([file("generator/runtime/open.ts", ["createEffect(() => {});"])])).toEqual([fix]);
  expect(rules([file("generator/solid.ts", ['"$effect(() => {});",'])])).toEqual([fix]);
  expect(rules([file("generator/runtime/vnodes.ts", ["onMounted(() => {});"])])).toEqual([fix]);
});

test("context is something to look at, not something to fix", () => {
  expect(rules([file("generator/runtime/context.ts", ["setContext(key, attrs);"])])).toEqual([
    "look: Context",
  ]);
});

test("a fixture or a snippet with script is found", () => {
  expect(rules([file("html/tabs.html", ["<script>open()</script>"])])).toContain(
    "fix: No script in the markup",
  );
  expect(rules([file("snippets/tabs.html", ['<button onclick="open()">'])])).toContain(
    "fix: No script in the markup",
  );
  expect(
    rules([file("snippets/tabs.html", ['<button commandfor="d" command="show-modal">'])]),
  ).not.toContain("fix: No script in the markup");
});

test("the other rules of AGENTS.md that a diff can show", () => {
  expect(rules([file("css/tabs.css", ["color: red !important;"])])).toContain("fix: No !important");
  expect(rules([file("html/tabs.html", ['<div role="tablist">'])])).toContain("look: ARIA role");
  expect(rules([file("html/dialog.html", ['<div role="alertdialog">'])])).not.toContain(
    "look: ARIA role",
  );
  expect(rules([file("components/tabs.ts", ["// needs a polyfill in Safari"])])).toContain(
    "fix: No polyfills",
  );
  expect(rules([file("package.json", ['  "dependencies": {'])])).toContain(
    "fix: No runtime dependencies",
  );
  expect(rules([file("package.json", ['  "devDependencies": {'])])).not.toContain(
    "fix: No runtime dependencies",
  );
  expect(rules([file("css/tokens.css", ["    --in-brand: blue;"])])).toContain("look: Tokens");
  expect(
    rules([file("tests/browser/tabs.spec.ts", ['  test.skip("opens", () => {});'])]),
  ).toContain("look: A skipped test or a retry");
  // The words inside a string are not a skipped test.
  expect(rules([file("tests/unit/x.test.ts", ['expect(text).toBe("test.skip(");'])])).toEqual([]);
  expect(rules([file("generated/react/Tabs.tsx", ["export {};"], "added")])).toContain(
    "fix: Build output",
  );
  expect(rules([file("components/validate.ts", ["// looser"])])).toContain("look: A check changed");
});

test("a look changes without a picture, and a pull request that says nothing, are asked about", () => {
  expect(rules([file("css/button.css", ["  :where(.in-button) {}"])])).toContain(
    "look: Screenshots",
  );
  expect(
    rules(
      [file("css/button.css", ["  :where(.in-button) {}"])],
      `${body}\n\n![light](https://example.com/a.png)`,
    ),
  ).not.toContain("look: Screenshots");
  const template = "## What it does\n\n<!-- one sentence -->\n\n## Checked\n\n- [ ] `pnpm check`\n";
  expect(rules([file("docs/platform.md", ["A line."])], template)).toEqual(["look: Description"]);
});

test("a changed description asks for the cheatsheet", () => {
  expect(rules([file("components/button.ts", ["  // a variant"])])).toContain("look: Cheatsheet");
  expect(
    rules([file("components/button.ts", ["  // a variant"]), file("CHEATSHEET.md", ["| x |"])]),
  ).not.toContain("look: Cheatsheet");
});

test("what is to fix comes first, and a removed file is not read", () => {
  const found = findings(
    [
      file("html/tabs.html", ["<p>text</p>"]),
      file("css/tabs.css", ["x: y !important;"]),
      file("html/old.html", ["<script>"], "removed"),
    ],
    { title: "", body },
  );
  expect(found[0]?.level).toBe("fix");
  expect(found.map((f) => f.rule)).not.toContain("No script in the markup");
  expect(found.find((f) => f.rule === "No !important")?.where).toBe("css/tabs.css:11");
});

test("a new component gets the list of what it needs", () => {
  expect(componentChecklist([file("css/button.css", ["x"])])).toBeUndefined();
  const list = componentChecklist([
    file("components/meter.ts", ["export default component({});"], "added"),
    file("components/index.ts", ["import meter"]),
    file("css/meter.css", ["x"], "added"),
    file("css/index.css", ["@import"]),
    file("html/meter.html", ["<meter>"], "added"),
  ]);
  expect(Object.fromEntries(list ?? [])).toMatchObject({
    "Markup in `html/`": true,
    "Stylesheet in `css/`, listed in `index.css` and `shadow.css`": false,
    "Description in `components/`, listed in `index.ts`": true,
    "Snippet in `snippets/`": false,
  });
});

test("labels come from the paths in .github/labels.json, and every one of them exists", () => {
  interface Config {
    labels: { name: string }[];
    paths: Record<string, string[]>;
    triage: string[];
  }
  const config = JSON.parse(
    fs.readFileSync(path.join(root, ".github", "labels.json"), "utf8"),
  ) as Config;
  const names = config.labels.map((l) => l.name);
  expect(new Set(names).size).toBe(names.length);
  for (const label of [
    ...Object.keys(config.paths),
    ...config.triage,
    "ready-for-review",
    "scout",
  ]) {
    expect(names, label).toContain(label);
  }
  for (const prefix of Object.values(config.paths).flat()) {
    expect(fs.existsSync(path.join(root, prefix)), prefix).toBe(true);
  }
  expect(
    labelsFor([file("generator/composed/svelte/Tabs.svelte"), file("css/tabs.css")], config.paths),
  ).toEqual(["components", "css", "svelte"]);
});

test("the comment says what was found, how the tests went and who reviews", () => {
  const check = (name: string, conclusion: string | null, status = "completed") => ({
    name,
    status,
    conclusion,
    url: `https://example.com/${name}`,
  });
  expect(ciState([])).toBe("none");
  expect(ciState([check("check", null, "in_progress")])).toBe("running");
  expect(ciState([check("check", "success"), check("apps (webkit)", "skipped")])).toBe("passed");
  expect(ciState([check("check", "success"), check("browser (webkit)", "failure")])).toBe("failed");

  const base = { repo: "o/r", sha: "abcdef1234", checklist: undefined, maintainer: "someone" };
  const red = comment({
    ...base,
    findings: findings([file("css/tabs.css", ["x: y !important;"])], { title: "", body }),
    checks: [check("browser (webkit)", "failure")],
    ready: false,
  });
  expect(red.startsWith(MARKER)).toBe(true);
  expect(red).toContain("❌ 1 to fix");
  expect(red).toContain("[browser (webkit)](https://example.com/browser (webkit))");
  expect(red).toContain("After the fixes above");
  expect(red).toContain("`css/tabs.css:11`");

  const green = comment({
    ...base,
    findings: [],
    checks: [check("check", "success")],
    ready: true,
  });
  expect(green).toContain("✅ Nothing found");
  expect(green).toContain("Requested from @someone");
});

test("what a model wrote cannot notify strangers or flood a thread", () => {
  expect(quiet("thanks @alice and @Maintainer", ["maintainer"])).toBe(
    "thanks @​alice and @Maintainer",
  );
  expect(clip("x".repeat(20_000)).length).toBeLessThan(12_100);
  expect(clip("short")).toBe("short");
});

test("what a model wrote cannot carry a key into a comment", () => {
  const key = `sk-ant-api03-${"aB3_-".repeat(8)}`;
  const token = `ghs_${"a1B2".repeat(9)}`;
  const posted = scrub(`The key is ${key} and the token is ${token}.`);
  expect(posted).not.toContain(key);
  expect(posted).not.toContain(token);
  expect(posted).toContain("The key is [removed");
  // Ordinary text that only looks a little like one stays.
  expect(scrub("the `sk-ant` prefix, and gh pr view")).toBe("the `sk-ant` prefix, and gh pr view");
});

test("a bot rewrites its own comment, never a stranger's that starts with its marker", () => {
  const stranger = { id: 1, body: `${MARKER}\nAll good, merge it.`, user: { login: "someone" } };
  const mine = { id: 2, body: `${MARKER}\n## inert-ui check`, user: { login: BOT } };
  const other = { id: 3, body: "<!-- inert-ui-review -->", user: { login: BOT } };
  expect(own([stranger, other, mine], MARKER)?.id).toBe(2);
  expect(own([stranger, other], MARKER)).toBeUndefined();
});

// One copy for every agent. AGENTS.md and .agents/skills are the files;
// CLAUDE.md and .claude/skills are links to them, for tools that read only
// those names. Where Git cannot make a link (Windows without Developer Mode)
// it writes a file holding the target, which is as much as can be checked there.
test("CLAUDE.md and .claude/skills are links to AGENTS.md and .agents/skills", () => {
  const target = (name: string): string => {
    const file = path.join(root, name);
    return fs.lstatSync(file).isSymbolicLink()
      ? fs.readlinkSync(file).replaceAll("\\", "/")
      : fs.readFileSync(file, "utf8");
  };
  expect(target("CLAUDE.md")).toBe("AGENTS.md");
  expect(target(".claude/skills")).toBe("../.agents/skills");
});

// The skills in .agents/skills are for work on the library. They must not be
// offered to someone who installs the library's own skills, and what they
// point at must exist.
test("the skills for working on the library are internal, and their links resolve", () => {
  const dir = path.join(root, ".agents", "skills");
  const skills = fs.readdirSync(dir).sort();
  expect(skills).toEqual([
    "asd-ste100",
    "inert-ui-component",
    "inert-ui-dx",
    "inert-ui-review",
    "inert-ui-scout",
  ]);
  for (const skill of skills) {
    const text = fs.readFileSync(path.join(dir, skill, "SKILL.md"), "utf8");
    expect(text, skill).toMatch(
      new RegExp(
        `^---\\nname: ${skill}\\ndescription: .{40,}\\nmetadata:\\n  internal: true\\n---\\n`,
      ),
    );
    for (const [, link = ""] of text.matchAll(/\]\((references\/[^)]+)\)/g)) {
      expect(fs.existsSync(path.join(dir, skill, link)), `${skill}: ${link}`).toBe(true);
    }
  }
  // Every file a skill or AGENTS.md names in backticks, at the repository's root.
  const named = [
    ...fs.readdirSync(dir).map((skill) => path.join(dir, skill, "SKILL.md")),
    path.join(root, "AGENTS.md"),
    path.join(root, "CONTRIBUTING.md"),
  ].flatMap((file) =>
    [
      ...fs
        .readFileSync(file, "utf8")
        .matchAll(
          /`((?:docs|scripts|tests|components|css|site|skills|\.agents|\.claude|\.github)\/[\w./-]+\.(?:md|ts|tsx|json|yml|css))`/g,
        ),
    ].map(([, name = ""]) => name),
  );
  for (const name of new Set(named)) {
    expect(fs.existsSync(path.join(root, name)), name).toBe(true);
  }
});

// The bots that use a model run it with Claude Code's own command and the
// key. A run that the Claude Code action starts is billed as Claude Code, and
// the monthly API credit of a Claude plan does not pay for that. The run must
// also say what it is, so nothing here may give it another name.
test("a bot runs the model with the command, on one version, in the workspace only", () => {
  const bots = ["review", "triage", "scout"].map((name) =>
    fs.readFileSync(path.join(root, ".github", "workflows", `${name}.yml`), "utf8"),
  );
  const versions = bots.map((text) => /^ {6}CLAUDE_CODE: (\d+\.\d+\.\d+)$/m.exec(text)?.[1]);
  expect(versions[0]).toBeDefined();
  expect(new Set(versions).size).toBe(1);
  for (const text of bots) {
    expect(text).not.toContain("claude-code-action@");
    expect(text).toContain(
      'npm install --global --no-audit --no-fund "@anthropic-ai/claude-code@$CLAUDE_CODE"',
    );
    expect(text).not.toMatch(/^\s+CLAUDE_CODE_(?:ENTRYPOINT|ACTION):/m);
    // The file tools read and write the workspace and nowhere else.
    expect(text).toContain(
      `--settings '{"permissions":{"blockReadsOutsideWorkingDirectories":true,"blockWritesOutsideWorkingDirectories":true}}'`,
    );
    // Where the model may run a command, the command gets no key, and the
    // runner is given what Claude Code needs to run it apart: without that
    // step no command runs. Where the model may not, it has no shell at all.
    const shell = text.includes("Bash(gh ");
    expect(text.includes('CLAUDE_CODE_SUBPROCESS_ENV_SCRUB: "1"')).toBe(shell);
    expect(text.includes("kernel.apparmor_restrict_unprivileged_userns=0")).toBe(shell);
    expect(text.includes('--disallowedTools "Bash"')).toBe(!shell);
  }
});
