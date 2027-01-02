# Contributing to inert-ui

Thanks for looking. New components, fixes, docs and recipes are all welcome.

One thing first, because it decides most pull requests: **inert-ui builds only what the browser can do by itself.** A component is a native element with a class. If it needs script to work, it is not a component here. That limit is the point of the library, so "we don't build that" is a normal answer and not a rejection of you.

## Does my idea fit?

1. It works with JavaScript disabled.
2. It ships in current Chrome and Safari. Firefox is optional. Anything narrower is an enhancement with a working fallback. No polyfills.
3. There is no native element or attribute that already does it.
4. It adds little or nothing to the `in` vocabulary and nothing to the 40 tokens.

Yes to all four: open a pull request for a fix, or an issue first for a new component, prop or token. The reasons are in [the principles](docs/principles.md); what is already decided is in [the decisions](docs/decisions.md).

## Set up

Node 22.23.4 or later and pnpm 10. With nvm, `nvm install` reads the version from `.nvmrc`; `corepack enable` gives you the pnpm the repo pins.

```
pnpm install
pnpm exec playwright install
pnpm dev            the fixtures, at http://127.0.0.1:4173
pnpm check          types, lint, formatting, unit and contract tests
pnpm test:browser   builds, then the browser tests, with scripting disabled
pnpm test:apps      packs the library into each test app, builds and tests them
pnpm kitchen-sink   every component in one Next.js app, at :3000
pnpm --dir site dev the docs site (run pnpm build first)
```

On Windows, turn on Developer Mode before you clone, or clone with `git clone -c core.symlinks=true`. The repository holds two links (`CLAUDE.md` and `.claude/skills`), and without that Git writes them as small text files.

## How the repository is laid out

| Path | What it is |
|---|---|
| `html/` | The canonical markup of each component. It is the contract. |
| `css/` | One stylesheet per component, and the 40 tokens. |
| `snippets/` | Plain HTML to copy, one file per component. |
| `components/` | One description per component. Every framework version, the cheatsheet and the docs' API tables come from it. |
| `generator/` | The templates for React, Solid, Astro, Svelte and Vue, the helpers they share, and the few components written by hand. |
| `tests/` | Unit and contract tests, browser tests on the fixtures, and apps that install the packed library. |
| `examples/` | The kitchen sink and the htmx recipes. |
| `site/` | inertui.dev. |
| `skills/` | Skills for agents that build *with* the library. They ship in the package. |
| `.agents/skills/` | Skills for agents and people who work *on* the library. `.claude/skills` is a link to it. |

## Adding or changing a component

The order is always: plain HTML and CSS that work with scripting off, then the description, then the generator prints it for every framework, then tests, snippet and docs.

The steps, the rules for the CSS and the markup, and what each framework needs are in [`.agents/skills/inert-ui-component/`](.agents/skills/inert-ui-component/SKILL.md). It is written for agents and reads fine for people. [One component, file by file](.agents/skills/inert-ui-component/references/example.md) is the quickest way in.

## Pull requests

- A branch and one change. Fill in the template: what it does, what you verified and how, what you assumed.
- `pnpm check` and `pnpm test:browser` pass before you push.
- Screenshots in light and dark for anything with a look.
- If a check cannot be met, say so. Do not weaken the check.

What happens next:

1. **ci** runs types, lint, unit tests, and the browser and app tests in Chromium, WebKit and Firefox.
2. **The check bot** labels the pull request, reads the diff against the rules a diff can show, and keeps one comment with what it found and how the tests went. It runs nothing from your branch.
3. **The review bot** may add a review written by a model. It is short: five findings at most, each a defect, a broken rule, a missing test or a change that the description does not declare. It is advice. A maintainer with write access starts it with `/review`.
4. **A person reviews.** The check bot asks the maintainer once there is nothing left to fix and the tests are green. A person makes every decision.

## Working with an agent

The repository is set up for it, whichever agent you use: [`AGENTS.md`](AGENTS.md) holds the rules, and `.agents/skills/` holds the skills for adding a component, designing props, reviewing, running the scout, and writing in Simplified Technical English. `CLAUDE.md` and `.claude/skills` are links to those two, so there is one copy to read and to edit. Pull requests written by an agent are welcome. Say which agent, and whether you have read the diff. You are the author either way.

## Issues

- **A bug:** the browser and its version, how you use the library, and the least markup that shows it.
- **A new component, prop or variant:** the plain HTML you propose, its level, and what happens in a browser without the feature.
- **A question:** Discussions.

A model may label a new issue and write a first answer. It is not a decision.

## Releases

Until 1.0 a minor version may break. Changes go in [`CHANGELOG.md`](CHANGELOG.md).

A release is a merge:

1. Set `version` in `package.json`, and add that version to `CHANGELOG.md` as a heading, such as `## 0.2.0`.
2. Merge it to `main`.

The `release` workflow does the rest. It waits for ci on that commit, publishes to npm, tags the commit `v0.2.0` and writes the GitHub release. A merge that leaves the version alone publishes nothing. A version with a hyphen, such as `0.2.0-beta.1`, is published under `next` and not `latest`.

Nothing is published while `package.json` says `"private": true`, and no token is stored anywhere. npm trusts this repository's `release.yml` and nothing else, which is set once on npmjs.com: the package's settings, "Trusted publisher".

## Conduct and licence

Be kind; see the [code of conduct](CODE_OF_CONDUCT.md). By contributing you agree that your work is released under the [MIT licence](LICENSE).
