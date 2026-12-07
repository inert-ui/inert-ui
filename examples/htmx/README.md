# inert-ui with htmx

The htmx kitchen sink. Twelve recipes in one small app, for the moments when a server-rendered app needs a bit more than HTML gives it.

**The why**

inert-ui opens, closes and submits things with modern HTML. It doesn't ask a server for anything, on purpose. htmx does exactly that and nothing else, so the two fit well: htmx fetches HTML, inert-ui makes that HTML look and behave.

None of the components change for this. Every recipe is a few `hx-` attributes on markup you already have, and most of them start from a link or a form that works with no script at all.

It's an Astro app on a Node server. The data lives in memory.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/images/htmx-dark.png">
  <img alt="The Subscribers page: a bar with the pages and a search, the numbers, a filter, and a table with a checkbox, a status and two buttons in each row" src="../../docs/images/htmx-light.png">
</picture>

## Run it

From the root of the repository:

```
pnpm install
pnpm build
pnpm --filter @inert-ui/example-htmx dev
```

## What's in it

Two pages, laid out as an app. **Subscribers** is a list you add to, filter, tick and remove from. **Messages** has a sender you edit in place, a message that goes out with a progress bar, and a history with pages. The search in the bar at the top is on every page.

Each recipe says what it needs. _HTML first_ means it works with no script and htmx makes it nicer. _Needs htmx_ means it does nothing without it. _Composed_ means it's a trick: HTML and htmx get you something neither has a real feature for.

| | Recipe | Needs | Where |
|---|---|---|---|
| 1 | A dialog filled as it opens | Needs htmx | `components/Subscribers.astro` |
| 2 | A form in a dialog that stays open on errors | HTML first | `components/AddForm.astro` |
| 3 | Closing a dialog from the server | Composed | `pages/index.astro`, `pages/subscribers/[id].astro` |
| 4 | A field checked when it is left | HTML first | `components/NameField.astro` |
| 5 | A second select filled from the first, and server suggestions | HTML first, Needs htmx | `components/CityField.astro`, `pages/index.astro` |
| 6 | A card that turns into its form | HTML first | `components/SenderCard.astro` |
| 7 | A table filtered while you type | HTML first | `pages/index.astro` |
| 8 | Pages of a table without a page load | HTML first | `components/History.astro` |
| 9 | One action for the ticked rows | HTML first | `components/Subscribers.astro` |
| 10 | A row removed after a ConfirmDialog | HTML first | `components/Subscribers.astro` |
| 11 | Content that loads after the page and keeps up | Needs htmx | `components/Stats.astro` |
| 12 | A progress bar that follows a job | HTML first | `components/Send.astro` |

Each one has a page with the code to copy, as Astro and as plain HTML: [inertui.dev/docs/recipes](https://inertui.dev/docs/recipes/).

## Typed, end to end

Two files. Copy them.

**`src/hx.ts`** types `hx-` attributes on every element and every inert-ui component. The editor completes them, and `astro check` stops a value htmx would ignore:

```astro
<Button hx-swap="outerHTLM">Save</Button>
<!-- Type '"outerHTLM"' is not assignable … Did you mean '"outerHTML"'? -->
```

It also names the server's half, so no page spells a header by hand:

```ts
tell(Astro.response, { trigger: "subscribers-changed" }); // HX-Trigger, and the event has to exist
viaHtmx(Astro.request); // HX-Request
```

**`src/forms.ts`** has one schema for each form. A page gets typed values, or a message for each field that failed:

```astro
---
const form = await read(Astro.request, Sender);
if (form?.ok) {
  setSender(form.values); // { name: string; replyTo: string }
  return Astro.redirect("/messages", 303);
}
if (form) Astro.response.status = 422;
---

<SenderCard edit rejected={form} />
```

TypeScript lets any attribute with a hyphen through, so a misspelt `hx-traget` is not a type error. A test reads every `hx-` attribute the pages print and finds it instead.

## Two ways to answer

**The page answers.** A part of the page has an id, with plain links and forms inside. htmx follows them and takes the same part out of the page that comes back. The server has no endpoint for htmx, and with no script the same request is a page load.

```astro
<div id="sender" hx-boost="true" hx-target="this" hx-select="#sender" hx-swap="outerHTML" hx-push-url="false">
  <a class="in-button" href="/sender">Edit</a>
</div>
```

Used by the card (6), the filter (7), the pages (8), the progress bar (12).

**The server says what changed.** When one action shows in several places, its answer carries `HX-Trigger`. Every part that shows the data listens and fetches itself again. The form that changed the data doesn't know who is listening.

```astro
<div id="subscribers" hx-get="" hx-trigger="subscribers-changed from:body"
     hx-select="#subscribers" hx-swap="outerHTML" hx-disinherit="*">
```

Used by add and rename (3), the ticked rows (9), remove (10). The table and the numbers (11) listen.

## The recipes, in short

### 1. A dialog filled as it opens

One dialog for the whole table. The browser opens it, htmx fills it.

```astro
<Button commandfor="subscriber" command="show-modal"
        hx-get={`/subscribers/${row.id}`} hx-target="#subscriber-body">
  View
</Button>

<Dialog id="subscriber" inTitle="Subscriber">
  <DialogBody id="subscriber-body">Loading…</DialogBody>
</Dialog>
```

Swap the body, not the dialog. A dialog that gets replaced is a closed dialog.

### 2. A form in a dialog that stays open on errors

The form posts itself and swaps itself for the answer. The server prints it again with `inError`, the same way it would for a plain form.

```astro
<form id="add-form" action="/" method="post"
      hx-post="/" hx-target="this" hx-select="#add-form" hx-swap="outerHTML" hx-disinherit="*">
  <Field inLabel="Name" inInvalid="Enter a name." inError={errors.name}>
    <Input id="add-name" name="name" required value={sent.name} />
  </Field>
  …
</form>
```

The server answers a bad form with a 422. htmx ignores a 422 unless told otherwise, so `src/layouts/Page.astro` tells it otherwise in `htmx-config`.

### 3. Closing the dialog when it worked

HTML can't close a dialog from a server's answer. Two ways around it, both in the app:

- _No script._ On success the server changes where its answer goes, and sends the whole block back with the dialog closed. Used by "Add subscriber". The dialog leaves without its closing animation.
- _One line of script._ The server sends an event and the dialog has `hx-on:subscribers-changed="this.close()"`. Used by "Rename". Keeps the animation. Stops working if your CSP turns `htmx.config.allowEval` off.

```ts
tell(Astro.response, { retarget: "#add-subscriber", reselect: "#add-subscriber", reswap: "outerHTML" });
tell(Astro.response, { trigger: "subscribers-changed" });
```

### 4. A field checked when it is left

"Is this name taken?" is the server's to answer. The input asks when you leave it, and the whole Field comes back with the answer.

```astro
<Field id="name-field" inLabel="Name" inInvalid="Enter a name." inError={error}>
  <Input id="add-name" name="name" required value={value}
         hx-get="/parts/name" hx-target="#name-field" hx-swap="outerHTML"
         hx-sync="closest form:abort" />
</Field>
```

Same schema as the form itself, so the two can't disagree.

### 5. A second select filled from the first, and an input searched on the server

```astro
<Select id="add-country" name="country"
        hx-get="/parts/cities" hx-target="#city-field" hx-swap="outerHTML">…</Select>
<Field id="city-field" inLabel="City">…</Field>

<Input name="q" list="names" hx-get="/parts/names"
       hx-trigger="input changed delay:200ms" hx-target="#names" />
<datalist id="names"></datalist>
```

Swap the whole Field of the second select, not its options: a Select keeps its closed button inside itself. The suggestions are the browser's own `<datalist>`, so how they look is up to the browser.

### 6. A card that turns into its form

Edit is a link to a page with the form. Save posts it and comes back. That's the whole feature, and it works anywhere. Five attributes around it make it happen in place.

Focus follows: into the form's first field, onto the field with an error, and back to Edit. That's `autofocus`, which htmx honours after a swap.

### 7. A table filtered while you type

A GET form with a Filter button. With htmx it also answers as you type, and the address bar keeps up, so a reload or a shared link shows the same list.

```astro
<form action="/" hx-get="/" hx-trigger="input delay:300ms, submit"
      hx-target="#subscribers" hx-select="#subscribers" hx-swap="outerHTML"
      hx-push-url="true" hx-sync="this:replace">
```

### 8. Pages of a table without a page load

Plain `?page=2` links inside an island. The address changes, so reload, Back and a shared link all work. Each link has an id, so focus stays on the one you pressed.

### 9. One action for the ticked rows

One form, not around the table. Every checkbox names it with `form="bulk"`, and the button you pressed says what to do.

```astro
<form id="bulk" action="/subscribers/bulk" method="post" hx-post="/subscribers/bulk" hx-swap="none">
  <Button id="bulk-pause" type="submit" name="active" value="false">Pause</Button>
  <Button id="bulk-resume" type="submit" name="active" value="true">Resume</Button>
</form>
…
<Checkbox name="ids" value={row.id} form="bulk" aria-label={`Tick ${row.name}`} />
```

### 10. A row removed after a ConfirmDialog

The ConfirmDialog is untouched: it has an `action` and works as a plain form. Four attributes around it make htmx send that form and take the row out.

```astro
<span hx-boost="true" hx-target="closest tr" hx-swap="delete" hx-push-url="false">
  <ConfirmDialog inTitle={`Remove ${row.name}?`} inConfirmLabel="Remove" inVariant="danger"
                 action={`/subscribers/${row.id}/delete`}>
    <Button slot="trigger" inSize="sm" inVariant="ghost">Remove</Button>
  </ConfirmDialog>
</span>
```

No `hx-confirm` here: that one is the browser's own grey box.

### 11. Content that loads after the page and keeps up

The page ships a Skeleton. htmx fetches the numbers once it's there. After that they only listen for the event.

```astro
<div id="stats" hx-get="/stats"
     hx-trigger={`${loaded ? "" : "load, "}subscribers-changed from:body`}
     hx-select="#stats > *" hx-swap="innerHTML">
```

The element stays and its inside is swapped. A change that lands while the first request is out is kept by htmx and asked for next, which only works if the element is still there.

### 12. A progress bar that follows a job

While a message goes out, the page prints a `<progress>` where the form was, and that element asks for the page again twice a second. When it's done the page prints the form, which doesn't ask. Nothing tells htmx to stop.

```astro
<div id="send" hx-get="/messages" hx-trigger="every 500ms" hx-select="#send"
     hx-select-oob="#flash:innerHTML" hx-swap="outerHTML">
  <p id="send-label">Sending “{job.subject}”: {job.sent} of {job.recipients}.</p>
  <Progress value={job.sent} max={job.recipients} aria-labelledby="send-label" />
</div>
```

## What will catch you

- **Inheritance.** htmx hands a parent's attributes down to everything inside it. A `hx-select` or `hx-swap` on a form or a table quietly applies to every button in it that makes a request of its own. It caught this example twice. `hx-disinherit="*"` on the parent stops it.
- **Ids.** Give controls your own `id` in anything htmx swaps in. Ids the library makes up are counted per response, and two responses both start at `in-1`.
- **State.** The browser keeps it in the element. Replace an open dialog and you get a closed one. Replace an input and what was typed is gone.
- **Focus.** Replace the focused element and focus is lost, unless the new content has an element with the same id, or an `autofocus`.
- **Redirects.** The browser follows a 303 by itself. htmx never sees its headers, so `HX-Trigger` goes on a 200.
- **The first 20 ms.** htmx wires up swapped-in content a moment after it lands. A link clicked before that is just a link, and loads its page.

## Where to look

- `src/hx.ts`, `src/forms.ts`: the types.
- `src/pages/index.astro`, `src/pages/messages.astro`: the two pages. Each answers its own forms.
- `src/pages/sender.astro`, `src/pages/stats.astro`: a part of a page, as a page of its own.
- `src/pages/parts/`, `src/pages/subscribers/`: the few answers that are fragments.
- `src/components/`: one file for each part that htmx swaps.
- `src/layouts/Page.astro`: where htmx is loaded and configured.
- `tests/apps/htmx.spec.ts`, from the root: one test per recipe, and two with scripting off.
