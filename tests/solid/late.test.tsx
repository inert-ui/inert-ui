// A limit, pinned down: the wiring reads what is rendered when the component
// renders. Content that arrives later in the stream was not there to read.
import { renderToStream } from "@solidjs/web";
import { createMemo, Loading } from "solid-js";
import { expect, test } from "vitest";
import { Button, Dialog } from "../../generated/solid/index.ts";

function Late() {
  const label = createMemo(
    () => new Promise<string>((resolve) => setTimeout(() => resolve("Never mind"), 20)),
  );
  return (
    <form method="dialog">
      <Button>{label()}</Button>
    </form>
  );
}

test("what is there at once is wired, and what streams in later is not", async () => {
  const chunks: string[] = [];
  await new Promise<void>((resolve) => {
    renderToStream(() => (
      <Dialog aria-label="Late">
        <form method="dialog">
          <Button>Cancel</Button>
        </form>
        <Loading fallback={<p>Loading</p>}>
          <Late />
        </Loading>
      </Dialog>
    )).pipe({
      write: (chunk: string) => chunks.push(chunk),
      end: () => resolve(),
    });
  });
  const html = chunks.join("");
  // What was there at once is wired.
  expect(html).toContain('<button type="submit" class="in-button">Cancel</button>');
  // What came later in the stream is as it was written. This is the limit the
  // cheatsheet states: such a Button needs its type written by hand.
  expect(html).toContain('<button type="button" class="in-button">Never mind</button>');
});
