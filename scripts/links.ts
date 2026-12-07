// Checks every standard the descriptions link to: the page answers, and the
// part of it a link points at (`#the-dialog-element`) still exists. It needs
// the network, so it is not part of `pnpm check`; the scout runs it, and so
// should anyone who adds a link. Exits with 1 when a link is broken.
import { descriptions } from "../components/index.ts";

const links = [...new Set(descriptions.flatMap((d) => (d.standards ?? []).map((s) => s.url)))];

// One request per page, however many of its parts are linked.
const pages = new Map<string, Promise<{ status: number; html: string }>>();
function load(page: string): Promise<{ status: number; html: string }> {
  let loaded = pages.get(page);
  if (!loaded) {
    loaded = fetch(page, { redirect: "follow", headers: { "user-agent": "inert-ui link check" } })
      .then(async (response) => ({ status: response.status, html: await response.text() }))
      .catch(() => ({ status: 0, html: "" }));
    pages.set(page, loaded);
  }
  return loaded;
}

const broken: string[] = [];
await Promise.all(
  links.map(async (link) => {
    const url = new URL(link);
    const anchor = decodeURIComponent(url.hash.slice(1));
    url.hash = "";
    const { status, html } = await load(url.href);
    if (status !== 200) broken.push(`${link}: HTTP ${String(status)}`);
    else if (anchor && !html.includes(`id="${anchor}"`) && !html.includes(`id=${anchor}`)) {
      broken.push(`${link}: no element with id "${anchor}"`);
    }
  }),
);

if (broken.length) {
  console.error(broken.sort().join("\n"));
  process.exit(1);
}
console.log(`${String(links.length)} links checked, all answer`);
// An idle connection can keep Node waiting after the last answer.
process.exit(0);
