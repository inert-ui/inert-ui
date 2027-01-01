---
name: inert-ui-htmx
description: Use when inert-ui is used with htmx (hx- attributes on inert-ui markup or components, server-rendered HTML fragments). Covers dialogs filled or closed by a server's answer, forms that show server errors in place, a field checked on leaving, editing in place, bulk actions on ticked rows, removing a row after a ConfirmDialog, filtering and paging a table, progress of a job, content that loads later, and the htmx behaviours that break open dialogs and lose focus.
---

# inert-ui with htmx

Read the `inert-ui` skill first. Nothing in the library changes for htmx: components pass `hx-` attributes through to their element, like any other attribute. A working app with every recipe here is in `examples/htmx` of the repository, and each has a page at https://inertui.dev/docs/recipes/. Written for htmx 4 (`htmx.org@next` on npm). On htmx 2, read https://inertui.dev/docs/recipes/#still-on-htmx-2 first.

The examples are Astro. In plain HTML use the same attributes on the markup the cheatsheet shows, and read the `inert-ui-html` skill for how that markup is written.

## Rules

1. **Never swap an open Dialog, Popover or Details.** Replacing the element closes it. Target something inside it.
2. **Hand an attribute down with `:inherited`.** htmx 4 keeps an attribute on its own element. A wrapper that sets something for the links and forms inside writes `hx-boost:inherited`, `hx-push-url:inherited`.
3. **Give controls your own `id` in a fragment.** Ids the library makes up restart at `in-1` in every response and collide with the page's.
4. **Answer a rejected form with 422 and its HTML.** htmx 4 swaps it in like any other answer.
5. **Keep the plain form working.** Leave `action` and `method` on a form next to `hx-post`, so it works with no script.
6. **Start from a link or a form that works as a page.** Then make its container an island (below). The server needs no endpoint for htmx.
7. **Put focus back.** htmx returns focus to the element with the same `id` after a swap, and gives focus to `autofocus` in swapped content. Give an `id` to every control that is replaced while in use.
8. **Fill the corner for messages, do not replace it.** Keep one `<Toaster id="flash" role="status">` in the layout and answer with a `Toast` in an element with `hx-swap-oob="innerHTML"`, so the live region itself stays. See "A message after an action".
9. **Send `HX-Trigger` on a 200.** The browser follows a 303 by itself and htmx never sees its headers.
10. **Listen with `from:document`.** htmx fires a server's event on the element that asked, or on `document` when the swap removed it. `from:body` misses the second.

## Types, in Astro

Copy `examples/htmx/src/hx.ts` and `examples/htmx/src/forms.ts` from the repository. The first types `hx-` attributes on every element and component (a wrong `hx-swap` fails `astro check`) and has `tell(Astro.response, { trigger, retarget, reselect, reswap })`, `viaHtmx(request)` and `into(request, id)`. The second reads a form through a Zod schema: `const form = await read(Astro.request, Schema)` is `undefined` for a GET, `{ ok: true, values }`, or `{ ok: false, sent, errors }` to print the form again with `inError={errors.name}`.

## The island: the page answers

A container with an `id`, plain links and forms inside. `hx-boost` follows them, and its value says where the answer goes: the same container from the page that comes back, in place of this one.

```astro
<div id="sender" hx-boost:inherited="target:#sender select:#sender swap:outerHTML"
     hx-push-url:inherited="false">
  <Card>
    <p>Acme Letters, replies to hello@example.com</p>
    <footer><a class="in-button" href="/sender">Edit</a></footer>
  </Card>
</div>
```

Leave `hx-push-url` out when the address should change, as for pages of a table. htmx takes the page's title from the answer; add `ignoreTitle:true` to the swap where it should stay.

## The event: the server says what changed

When one action shows in several places, answer it with the header `HX-Trigger: subscribers-changed`. Each part that shows the data listens and requests itself.

```astro
<div id="subscribers" hx-get="" hx-trigger="subscribers-changed from:document"
     hx-select="#subscribers" hx-swap="outerHTML">
  <Table>…</Table>
</div>
```

## A message after an action

The layout has one corner for toasts. It is a live region, so what htmx puts in it is read out. An answer prints the toast beside its own HTML, and htmx moves it there.

```astro
<!-- Once, last in the layout. -->
<Toaster id="flash" role="status" />

<!-- In an answer. "auto" lets a message that says "done" leave by itself. -->
<div id="flash" hx-swap-oob="innerHTML">
  <Toast inTitle="Subscriber added" inVariant="success" inDismiss="auto" />
</div>
```

A problem the reader has to put right is `inVariant="danger"` with no `inDismiss`: it stays until it is closed. An error in a form belongs on its Field, with `inError`, not in a toast.

## A dialog filled as it opens

```astro
<Button commandfor="subscriber" command="show-modal"
        hx-get={`/subscribers/${row.id}`} hx-target="#subscriber-body">View</Button>

<Dialog id="subscriber" inTitle="Subscriber">
  <DialogBody id="subscriber-body">Loading…</DialogBody>
</Dialog>
```

## A form in a dialog that shows the server's errors

```astro
<form id="add-form" action="/" method="post" hx-post="/" hx-select="#add-form" hx-swap="outerHTML">
  <Field inLabel="Name" inInvalid="Enter a name." inError={errors.name}>
    <Input id="add-name" name="name" required value={sent.name} />
  </Field>
  <Button commandfor="add" command="close">Cancel</Button>
  <Button type="submit" inVariant="primary">Add</Button>
</form>
```

Cancel uses `command="close"`: a `<form method="dialog">` cannot sit inside another form.

## Closing a dialog on success

HTML cannot close a dialog from a response. Pick one:

- **No script.** Wrap the trigger and the Dialog in an element with an id. On success answer with the headers `HX-Retarget: #that-id`, `HX-Reselect: #that-id`, `HX-Reswap: outerHTML` and the block rendered fresh, which is closed. No closing animation.
- **One line.** Answer with the header `HX-Trigger: saved` and write the listener on the Dialog. `hx-on:` evaluates script: under a CSP it needs `unsafe-eval`, or htmx's `hx-csp` extension.

```astro
<Dialog id="subscriber" inTitle="Subscriber" hx-on:saved="this.close()">…</Dialog>
```

## Removing a row after a ConfirmDialog

Do not use `hx-confirm`: it shows the browser's own box. Wrap the ConfirmDialog; its form is sent by `hx-boost`.

```astro
<span hx-boost:inherited="target:'closest tr' swap:delete" hx-push-url:inherited="false">
  <ConfirmDialog inTitle="Remove Anna?" inConfirmLabel="Remove" inVariant="danger"
                 action="/subscribers/1/delete">
    <Button slot="trigger" inVariant="ghost">Remove</Button>
  </ConfirmDialog>
</span>
```

Answer with status 200 and an empty body. A 204 makes htmx do nothing.

## Filtering while typing

```astro
<form action="/" hx-get="/" hx-trigger="input delay:300ms, submit"
      hx-target="#results" hx-select="#results" hx-swap="outerHTML"
      hx-push-url="true" hx-sync="this:replace">
  <Field inLabel="Search"><Input id="q" type="search" name="q" /></Field>
  <Button type="submit">Filter</Button>
</form>
```

The target is the results, never the form: the field keeps focus. The pushed address must answer with the whole page.

## A select filled from another

Swap the second select's whole Field. A Select holds its closed button inside itself, so replacing only its options breaks it.

```astro
<Select id="country" name="country" hx-get="/parts/cities" hx-target="#city-field" hx-swap="outerHTML">…</Select>
<Field id="city-field" inLabel="City"><Select id="city" name="city">…</Select></Field>
```

## A field checked when it is left

The input asks on `change`, and the server prints the whole Field again with `inError` or `inHint`. Check the value again when the form is sent.

```astro
<Field id="name-field" inLabel="Name" inInvalid="Enter a name." inError={error}>
  <Input id="name" name="name" required value={value}
         hx-get="/parts/name" hx-target="#name-field" hx-swap="outerHTML"
         hx-sync="closest form:abort" />
</Field>
```

## Editing in place

The island above, with the form on a page of its own: Edit links to `/sender`, the form posts there, a save redirects (303) to the page with the card, Cancel links to it. Put `autofocus` on the form's first field. Put it on the Edit link only when the card is being swapped in: the request header `HX-Target` then names the container, as `div#sender`.

```astro
<div id="sender" hx-boost:inherited="target:#sender select:#sender swap:outerHTML"
     hx-push-url:inherited="false">
  <Card>
    <form id="sender-form" action="/sender" method="post">
      <Field inLabel="From" inInvalid="Enter a name." inError={errors.name}>
        <Input id="sender-name" name="name" required autofocus value={sent.name} />
      </Field>
    </form>
    <footer>
      <a class="in-button" href="/messages">Cancel</a>
      <Button type="submit" form="sender-form" inVariant="primary">Save</Button>
    </footer>
  </Card>
</div>
```

## One action for the ticked rows

One form outside the table. Each Checkbox names it with `form`, and the button that was pressed says what to do. Answer with the event, and the table reloads itself. Give the buttons ids so focus returns. A press anywhere on a row ticks its Checkbox: the library does that, with no script.

```astro
<form id="bulk" action="/subscribers/bulk" method="post" hx-post="/subscribers/bulk" hx-swap="none">
  <Button id="bulk-pause" type="submit" name="active" value="false">Pause</Button>
  <Button id="bulk-resume" type="submit" name="active" value="true">Resume</Button>
</form>
<Table>
  <tr>
    <td><Checkbox name="ids" value="1" form="bulk" aria-label="Tick Anna" /></td>
    <th scope="row">Anna</th>
  </tr>
</Table>
```

## Pages of a table

An island whose links are `?page=n`. Leave the address to change, so a reload and the Back button work. Give each link an `id`, or focus is lost when the links are replaced. Print Previous and Next on every page: where there is no page to go to, leave out `href`, so the numbers do not move.

```astro
<div id="history" hx-boost:inherited="target:#history select:#history swap:outerHTML">
  <Table>…</Table>
  <Pagination>
    <a id="history-previous" role="link" aria-disabled="true" tabindex="-1">Previous</a>
    <a id="history-1" href="?page=1" aria-current="page">1</a>
    <a id="history-2" href="?page=2">2</a>
    <a id="history-next" href="?page=2">Next</a>
  </Pagination>
</div>
```

## A progress bar that follows a job

While the job runs, the page prints this in place of the form. It asks for the page again and swaps itself. When the job is done the page prints the form, which has no `hx-trigger`, so the asking stops.

```astro
<div id="send" hx-get="/messages" hx-trigger="every 500ms" hx-select="#send"
     hx-select-oob="#flash:innerHTML" hx-swap="outerHTML">
  <p id="send-label">Sending: 2 of 4.</p>
  <Progress value={2} max={4} aria-labelledby="send-label" />
  <noscript><a href="/messages">Check again</a></noscript>
</div>
```

## Content that loads after the page

The page prints the placeholder. The page at `/stats` prints the same element with the content. Swap what is inside and keep the element: an event that arrives while the first request is out is then asked for after it.

```astro
<div id="stats" hx-get="/stats" hx-trigger="load, subscribers-changed from:document"
     hx-select="#stats > *" hx-swap="innerHTML ignoreTitle:true">
  <Skeleton />
  <noscript><a href="/stats">See the numbers</a></noscript>
</div>
```
