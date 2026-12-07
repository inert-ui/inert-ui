// The repository's star count, asked for once at build, with no token. It
// never fails the build: a refusal, a timeout or a private repository gives
// nothing, and the link then reads "Star" with no number.
import { site } from "./copy.ts";

async function ask(): Promise<number | undefined> {
  const path = new URL(site.repository).pathname;
  try {
    const response = await fetch(`https://api.github.com/repos${path}`, {
      headers: { accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return undefined;
    const count = ((await response.json()) as { stargazers_count?: unknown }).stargazers_count;
    return typeof count === "number" ? count : undefined;
  } catch {
    return undefined;
  }
}

const count = await ask();

/** "1.2k", "87", or nothing. */
export const stars: string | undefined =
  count === undefined ? undefined : count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);
