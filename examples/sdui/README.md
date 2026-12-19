# inert-ui: server-driven UI

Server-driven UI with HTML. The server decides what a screen shows and describes it as JSON: a list of blocks. The app prints one inert-ui component for each block, and htmx carries the changes.

It runs at [sdui.inertui.dev](https://sdui.inertui.dev). What you change there is yours alone, kept in a cookie for a day. Reset puts it back.

## What to try

- **Viewing as.** New account, Free and Pro get three screens from one app. The app has no screen of its own: it prints what the server describes.
- **An action.** Send a message, remove a subscriber, upgrade. A button names an action. The server runs it and describes the screen again.
- **The playground.** Edit the description and the screen follows. Break it and the screen stays, with what is wrong said under the field.
- **Blocks.** Every block the server may use, with a description that uses it and what that prints.

## Run it

From the root of the repository:

```
pnpm install
pnpm build
pnpm --filter @inert-ui/example-sdui dev
```

`pnpm build` builds the library, which the app imports as `inert-ui/astro`.

## How it is built

| File                          | Contents                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `src/describe.ts`             | The server's decision: it looks at the account and writes the description. There are no conditions inside a description.              |
| `src/screen.ts`               | The vocabulary: one schema for each of the fifteen blocks, the limits of a description, and what is wrong with one that does not fit. |
| `src/components/Blocks.astro` | The renderer: one component for each `type`. It does not compile when a block has no component.                                       |
| `src/blocks/`                 | A component for each block. Each prints components of the library and holds no state.                                                 |
| `src/act.ts`                  | The actions a button can name. The list is fixed, and each action reads what it is given through a schema.                            |
| `src/state.ts`                | The account, kept in the visitor's cookie, and the data a block can name.                                                             |
| `src/examples.ts`             | A description for each block, which the Blocks page prints.                                                                           |
| `src/layouts/App.astro`       | The shell and the app's own layout. No component is restyled.                                                                         |

## What makes it server-driven

- **The description is data.** `{ "type": "table", "source": "subscribers", "columns": ["name", "status"] }`. No markup, no link and no code.
- **Layout and data are two things.** A table names its rows. The rows are not in the description.
- **An action is a name.** `{ "label": "Upgrade to Pro", "do": "plan.change", "with": { "plan": "pro" } }`. The server has the list.
- **The server formats.** `"15,400 of 20,000"` arrives as that string.
- **Another client can ask for the same screen.** `GET /` with `Accept: application/json`, or [`/screen.json`](https://sdui.inertui.dev/screen.json), answers with the description and the data it names.

What it is not: the browser gets HTML, so there is no interpreter on the client and only a browser can show the screen. A native app would need its own renderer for the same description.

## A description that a visitor writes

The playground prints what a visitor types, so a description is read as any other input:

- Only the fifteen blocks. A key that is not listed is turned down, not ignored.
- Every string is printed as text.
- An action is a name from the server's list.
- 4,000 characters, 60 blocks, 6 levels.
- A content security policy lets only the app's own script run.

## Works without script

Every action is a form that posts to the page it is on, and the playground has an Apply button. htmx only makes the answer arrive in place: it takes the app out of the page that answers and changes what differs.

## What will catch you

- **An open dialog and a swap.** A modal dialog that is changed in place stays modal with nothing to see, and the page behind it cannot be used. Each ConfirmDialog here gets an id no other screen has, so the answer brings a new dialog and the open one leaves the page.
- **A field the visitor typed in.** Changing a field in place does not change what was typed. The playground's field sits in an element whose id changes with the description, so a new description brings a new field.
- **Nothing should move.** A block that can change keeps its box: the two offers aside, an action on a screen changes text and numbers, not heights. The tests measure it.
