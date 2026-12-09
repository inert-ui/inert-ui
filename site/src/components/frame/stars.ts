// The Star button shows the count the page was built with. This asks GitHub
// for the count of the moment and writes it in its place, so a new star shows
// without a build. Without script, or when GitHub gives nothing, the built
// count stays.
//
// It is the one request a page makes to another host. GitHub answers a
// visitor 60 times an hour, so the answer is kept in the browser: a count for
// five minutes, and the lack of one for a minute.
import { ask, short } from "../../data/stargazers.ts";

const KEY = "inert-ui-stars";
/** How long an answer is kept, in milliseconds. */
const KEPT = { count: 5 * 60_000, nothing: 60_000 };

interface Answer {
  /** `null` when GitHub gave nothing. */
  count: number | null;
  /** When it was asked for. */
  at: number;
}

/** The last answer, while it is still fresh. Storage can be turned off: then there is none. */
function known(): Answer | undefined {
  try {
    const answer = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Answer> | null;
    if (typeof answer?.at !== "number") return undefined;
    const count = typeof answer.count === "number" ? answer.count : null;
    const fresh = Date.now() - answer.at < (count === null ? KEPT.nothing : KEPT.count);
    return fresh ? { count, at: answer.at } : undefined;
  } catch {
    return undefined;
  }
}

function keep(count: number | null): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ count, at: Date.now() } satisfies Answer));
  } catch {
    // Not kept: the next page asks again.
  }
}

const places = document.querySelectorAll<HTMLElement>("[data-stars]");
const repository = places[0]?.dataset["stars"];

function show(count: number | null): void {
  if (count === null) return;
  for (const place of places) {
    place.textContent = short(count);
    place.hidden = false;
  }
}

if (repository) {
  const answer = known();
  if (answer) show(answer.count);
  else {
    void ask(repository).then((asked) => {
      const count = asked ?? null;
      keep(count);
      show(count);
    });
  }
}
