// The repository's star count: how GitHub is asked for it, and how it is
// written. The build uses this for the number in the page, and the page's
// script uses it in the browser for the number of the moment.

/**
 * Asks GitHub how many stars a repository has. `repository` is "/owner/name".
 * No token is sent: the count is public. It never throws: a refusal, a
 * timeout or a private repository gives nothing.
 */
export async function ask(repository: string): Promise<number | undefined> {
  try {
    const response = await fetch(`https://api.github.com/repos${repository}`, {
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

/** "1.2k" or "87". */
export const short = (count: number): string =>
  count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);
