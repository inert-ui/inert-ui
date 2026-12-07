// Posts what a model wrote, and nothing else. The review, triage and scout
// bots let the model read, and write one file; this script is the only thing
// that touches GitHub with it. So whatever an issue, a diff or a web page
// talks the model into, the worst it can do is a wrong comment, or a wrong
// label from the list.
//
//   node scripts/bots/apply.ts review <number> <review.md>
//   node scripts/bots/apply.ts triage <number> <triage.json>
//   node scripts/bots/apply.ts scout <report.md> <data.md> <links.txt>
import fs from "node:fs";
import path from "node:path";
import { root } from "../paths.ts";
import { addLabels, api, ensureLabels, repo, sticky } from "./github.ts";
import { clip, quiet, scrub } from "./rules.ts";

interface Config {
  labels: { name: string; color: string; description: string }[];
  triage: string[];
}

const [, , kind, ...rest] = process.argv;
const config = JSON.parse(
  fs.readFileSync(path.join(root, ".github", "labels.json"), "utf8"),
) as Config;
const read = (file: string | undefined): string =>
  file && fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim() : "";

const maintainer = (process.env.MAINTAINER ?? "").toLowerCase();
/** What a model wrote, made safe to post: no keys, no mentions, not too long. */
const safe = (text: string): string => clip(quiet(scrub(text), [maintainer]));

if (kind === "scout") {
  const [report, data, links] = rest.map(read);
  const body = [
    report
      ? safe(report)
      : "No model wrote a report for this run: `ANTHROPIC_API_KEY` is not set, or the run did not finish. The data below is complete; reading it is left to a person.",
    "",
    "<details><summary>Platform data</summary>",
    "",
    data || "The data script did not run.",
    "",
    "</details>",
    "",
    "<details><summary>Links to standards</summary>",
    "",
    "```",
    links || "The link check did not run.",
    "```",
    "",
    "</details>",
    "",
    "<sub>Opened by the scout workflow. How it works: `docs/scout.md`. What it watches: `scripts/scout-watch.ts`.</sub>",
  ].join("\n");
  await ensureLabels(config.labels);
  const issue = await api<{ number: number }>("POST", `/repos/${repo()}/issues`, {
    title: `Scout report, ${new Date().toISOString().slice(0, 10)}`,
    body,
    labels: ["scout"],
  });
  console.log(`Opened #${issue.number}`);
  process.exit(0);
}

const issue = Number(rest[0]);
const text = read(rest[1]);
if ((kind !== "review" && kind !== "triage") || !Number.isInteger(issue)) {
  console.error(
    "usage: apply.ts review|triage <number> <file>, or apply.ts scout <report> <data> <links>",
  );
  process.exit(2);
}
if (!text) {
  console.log("The model wrote nothing. Nothing to post.");
  process.exit(0);
}

if (kind === "review") {
  const marker = "<!-- inert-ui-review -->";
  const footer =
    "<sub>Written by a model from the diff and the rules in AGENTS.md. It is advice; the maintainer decides. Comment `/review` to run it again.</sub>";
  await sticky(issue, marker, [marker, safe(text), "", footer].join("\n"));
} else {
  interface Triage {
    labels?: unknown;
    comment?: unknown;
  }
  let triage: Triage;
  try {
    triage = JSON.parse(text) as Triage;
  } catch {
    console.error("The triage file is not JSON. Nothing was posted.");
    process.exit(1);
  }
  // Only labels from the list, whatever the file asks for.
  const labels = (Array.isArray(triage.labels) ? triage.labels : []).filter(
    (label): label is string => typeof label === "string" && config.triage.includes(label),
  );
  await ensureLabels(config.labels);
  await addLabels(issue, labels);
  if (typeof triage.comment === "string" && triage.comment.trim()) {
    const marker = "<!-- inert-ui-triage -->";
    const footer =
      "<sub>Written by a model from this issue and the project's principles. A maintainer reads every issue; this is a first answer, not a decision. Comment `/triage` to run it again.</sub>";
    await sticky(issue, marker, [marker, safe(triage.comment), "", footer].join("\n"));
  }
  console.log(`#${issue}: labels ${labels.join(", ") || "none"}`);
}
