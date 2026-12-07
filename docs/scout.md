# The scout (principle 4)

An agent that runs every two weeks and reports what has changed in the web platform that matters to this library: what could become a component, and what would make a component that exists better.

## Sources

Specifications, from the principle:

- https://html.spec.whatwg.org/
- https://github.com/whatwg/html
- https://blog.whatwg.org/
- https://drafts.csswg.org/
- https://www.w3.org/TR/

Shipping data, added because the support rule turns on what ships in Chrome and Safari, not only on what is specified:

- Baseline and the web-features data
- Chrome, Safari and Firefox release notes
- Open UI proposals

## What it does

1. Lists features that are new or have changed status since the last run.
2. For each, says what component it enables or changes.
3. Marks every candidate at one of the three levels: native, enhanced or composed.
4. Goes through the components that exist. For each limit a component lives with (`LIMITS` in `scripts/scout-watch.ts`), and for everything that shipped under what a component prints or is styled with, it says whether the component can now be made better. The DatePicker is the example: the calendar of `<input type="date">` is the browser's own today, so anything that lets it be styled or replaced is reported.
5. Re-checks the rows in `platform.md` and flags any that are out of date.
6. Flags a component that can be promoted, for example a composed one that can become native.
7. Checks that no library prop has come to collide with a new HTML attribute.
8. Runs `pnpm links`: every standard a component links to still answers, and the part of the page it points at still exists. A pattern that has moved, or one the components now follow or no longer differ from, goes in the report.

## The report

Short. For each item: the feature, where it ships, the level, and a suggested action (build, enhance, promote, polish, watch, nothing). "Polish" is a change to a component that exists and keeps its level.

Principle 1 applies here first: if the platform doesn't support it, the suggestion is "watch", not "build".

## How it runs

`.github/workflows/scout.yml`, on the 1st and the 15th of each month, and by hand from the Actions tab.

1. `node scripts/scout.ts` reads the web-features data and prints what moved: watched features whose standing changed, HTML and CSS that newly ship in Chrome and Safari, what is newly Baseline, and what came to Chrome or to Safari that touches an existing component. For the last, it reads what each file in `snippets/` prints and what each stylesheet in `css/` uses. `scripts/scout-watch.ts` holds the list of what is watched and the limits the components live with. This half needs no key; `pnpm scout` runs it on your machine.
2. `node scripts/links.ts` checks the links.
3. A model reads both, the sources above and the repository, and writes the report. It follows `.agents/skills/inert-ui-scout/SKILL.md`. This half needs the repository secret `ANTHROPIC_API_KEY`.
4. The report is opened as an issue labelled `scout`, with the data under it. Without the key the issue holds the data alone.

The scout reports. It does not edit `platform.md`, change a component or open a pull request: a person does that, and changes the row in `scripts/scout-watch.ts` in the same pull request. When a limit is lifted, its row leaves `LIMITS`.
