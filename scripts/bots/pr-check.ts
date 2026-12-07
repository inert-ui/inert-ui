// The check bot. Reads a pull request's diff through the API, labels it by
// the paths it changes, holds it against the rules a diff can show, reports
// the tests' result, and asks the maintainer for a review once there is
// nothing to fix and the tests are green. It keeps one comment and rewrites it.
//
// It needs no key and costs nothing but the minutes it runs. It is started by
// .github/workflows/pr-check.yml from a checkout of the default branch, so no
// file of the pull request is ever on disk, let alone run.
//
//   PR_NUMBER                              the pull request, or
//   HEAD_OWNER, HEAD_BRANCH, HEAD_SHA      the commit a finished ci run was for
//   MAINTAINER                             who is asked for a review
//   DRY_RUN=1                              print the comment, change nothing
import fs from "node:fs";
import path from "node:path";
import { root } from "../paths.ts";
import { addLabels, all, api, ensureLabels, removeLabel, repo, sticky } from "./github.ts";
import {
  MARKER,
  comment,
  componentChecklist,
  ciState,
  findings,
  labelsFor,
  type ChangedFile,
  type Check,
} from "./rules.ts";

interface PullRequest {
  number: number;
  title: string;
  body: string | null;
  draft: boolean;
  state: string;
  user: { login: string };
  head: { sha: string };
  labels: { name: string }[];
}

interface CheckRun {
  name: string;
  status: string;
  conclusion: string | null;
  html_url: string;
  app: { slug: string } | null;
}

interface Config {
  labels: { name: string; color: string; description: string }[];
  paths: Record<string, string[]>;
}

const READY = "ready-for-review";

async function find(): Promise<PullRequest | undefined> {
  const number = process.env.PR_NUMBER;
  if (number) return api<PullRequest>("GET", `/repos/${repo()}/pulls/${number}`);
  const { HEAD_OWNER: owner, HEAD_BRANCH: branch, HEAD_SHA: sha } = process.env;
  if (!owner || !branch) return undefined;
  const open = await all<PullRequest>(
    `/repos/${repo()}/pulls?state=open&head=${encodeURIComponent(`${owner}:${branch}`)}`,
  );
  return open.find((p) => p.head.sha === sha) ?? open[0];
}

const pull = await find();
if (!pull || pull.state !== "open") {
  console.log("No open pull request for this run.");
  process.exit(0);
}

const config = JSON.parse(
  fs.readFileSync(path.join(root, ".github", "labels.json"), "utf8"),
) as Config;
const maintainer = process.env.MAINTAINER ?? repo().split("/")[0] ?? "";

const files = await all<ChangedFile>(`/repos/${repo()}/pulls/${pull.number}/files`);
const runs = await api<{ check_runs: CheckRun[] }>(
  "GET",
  `/repos/${repo()}/commits/${pull.head.sha}/check-runs?per_page=100`,
);
// The jobs of the ci workflow. The bots' own jobs are named "bot: …".
const checks: Check[] = runs.check_runs
  .filter((run) => run.app?.slug === "github-actions" && !run.name.startsWith("bot"))
  .map((run) => ({
    name: run.name,
    status: run.status,
    conclusion: run.conclusion,
    url: run.html_url,
  }));

const found = findings(files, { title: pull.title, body: pull.body ?? "" });
const ready = !pull.draft && !found.some((f) => f.level === "fix") && ciState(checks) === "passed";

const labels = labelsFor(files, config.paths);
const body = comment({
  repo: repo(),
  sha: pull.head.sha,
  findings: found,
  checklist: componentChecklist(files),
  checks,
  maintainer,
  ready,
});

// DRY_RUN=1 prints what would be posted and changes nothing.
if (process.env.DRY_RUN) {
  console.log(`labels: ${labels.join(", ")}\n\n${body}`);
  process.exit(0);
}

await ensureLabels(config.labels);
await addLabels(pull.number, labels);
await sticky(pull.number, MARKER, body);

const wasReady = pull.labels.some((label) => label.name === READY);
if (ready && !wasReady) {
  await addLabels(pull.number, [READY]);
  if (maintainer && pull.user.login !== maintainer) {
    try {
      await api("POST", `/repos/${repo()}/pulls/${pull.number}/requested_reviewers`, {
        reviewers: [maintainer],
      });
    } catch (error) {
      // Not a collaborator, or already asked. The comment names them either way.
      console.log(String(error));
    }
  }
} else if (!ready && wasReady) {
  await removeLabel(pull.number, READY);
}

console.log(
  `#${pull.number}: ${found.length} findings, tests ${ciState(checks)}, ${ready ? "ready for review" : "not ready"}`,
);
