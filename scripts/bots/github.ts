// The little of GitHub's REST API the bots need, with the token a workflow
// gives them. No dependency: the bots run from a bare checkout, before any
// install, so that nothing a pull request brings is ever executed.

import { own, type PostedComment } from "./rules.ts";

const API = "https://api.github.com";

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

/** `owner/name`, from the workflow. */
export const repo = (): string => env("GITHUB_REPOSITORY");

export async function api<T>(
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(path.startsWith("https://") ? path : `${API}${path}`, {
    method,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${env("GITHUB_TOKEN")}`,
      "x-github-api-version": "2022-11-28",
      "user-agent": "inert-ui bots",
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    throw new Error(`${method} ${path}: ${String(response.status)} ${await response.text()}`);
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

/** Every page of a list. */
export async function all<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= 30; page++) {
    const batch = await api<T[]>(
      "GET",
      `${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`,
    );
    items.push(...batch);
    if (batch.length < 100) break;
  }
  return items;
}

/**
 * Keeps one comment per marker on an issue or a pull request: rewrites the
 * bot's own comment that starts with the marker, or adds it.
 */
export async function sticky(issue: number, marker: string, body: string): Promise<void> {
  const comments = await all<PostedComment>(`/repos/${repo()}/issues/${issue}/comments`);
  const mine = own(comments, marker);
  if (mine) await api("PATCH", `/repos/${repo()}/issues/comments/${mine.id}`, { body });
  else await api("POST", `/repos/${repo()}/issues/${issue}/comments`, { body });
}

interface Label {
  name: string;
  color: string;
  description: string;
}

/** Creates the labels of .github/labels.json that the repository lacks. */
export async function ensureLabels(labels: readonly Label[]): Promise<void> {
  const existing = new Set(
    (await all<{ name: string }>(`/repos/${repo()}/labels`)).map((l) => l.name.toLowerCase()),
  );
  for (const label of labels) {
    if (!existing.has(label.name.toLowerCase()))
      await api("POST", `/repos/${repo()}/labels`, label);
  }
}

export async function addLabels(issue: number, labels: readonly string[]): Promise<void> {
  if (labels.length) await api("POST", `/repos/${repo()}/issues/${issue}/labels`, { labels });
}

export async function removeLabel(issue: number, label: string): Promise<void> {
  try {
    await api("DELETE", `/repos/${repo()}/issues/${issue}/labels/${encodeURIComponent(label)}`);
  } catch {
    // It was not there.
  }
}
