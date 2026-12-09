// The repository's star count as the page is built with it: asked for once,
// with no token. It never fails the build: when GitHub gives nothing, the
// link reads "Star" with no number. In a browser the page's script
// (components/frame/stars.ts) replaces it with the count of the moment, so a
// new star shows without a build.
import { site } from "./copy.ts";
import { ask, short } from "./stargazers.ts";

/** "/owner/name", as GitHub's API names the repository. */
export const repository = new URL(site.repository).pathname;

const count = await ask(repository);

/** "1.2k", "87", or nothing. */
export const stars: string | undefined = count === undefined ? undefined : short(count);
