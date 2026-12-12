// The contract for the components added in 0.1.1: each generated React
// component prints exactly the markup in html/.
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import {
  Alert,
  Button,
  ButtonGroup,
  Input,
  InputGroup,
  InputGroupText,
  Meter,
  ScrollArea,
  Segment,
  Segmented,
  Tab,
  TabPanel,
  Tabs,
  Toast,
  Toaster,
  Toggle,
} from "../../generated/react/index.ts";
import { fixture, normalise } from "./html.ts";

const render = (element: ReactElement): string => normalise(renderToStaticMarkup(element));

test("Tab prints its label from inLabel, and TabPanel the panel after it", () => {
  const html = fixture("tabs");
  expect(html).toContain(
    render(
      <>
        <Tab name="settings" id="tab-password" value="password" inLabel="Password" />
        <TabPanel id="panel-password">
          <p>Change it here. You stay signed in on this device.</p>
        </TabPanel>
      </>,
    ),
  );
  expect(html).toContain(
    render(
      <Tab name="settings" id="tab-account" value="account" defaultChecked inLabel="Account" />,
    ),
  );
  expect(html).toContain(
    render(<Tab name="settings" id="tab-billing" value="billing" disabled inLabel="Billing" />),
  );
  // Without it, the radio alone, and Tabs is the element around them.
  expect(render(<Tab name="t" value="a" />)).toBe(
    normalise('<input class="in-tabs-radio" type="radio" name="t" value="a">'),
  );
  expect(render(<Tabs id="tabs" className="mine" />)).toBe(
    normalise('<div class="in-tabs mine" id="tabs"></div>'),
  );
});

test("Segmented and Segment print the fixture's markup", () => {
  expect(fixture("tabs")).toContain(
    render(
      <Segmented aria-label="Billing period" inSize="sm" id="period">
        <Segment name="period" value="month" defaultChecked inLabel="Monthly" />
        <Segment name="period" value="year" inLabel="Yearly" />
        <Segment name="period" value="life" disabled inLabel="Lifetime" />
      </Segmented>,
    ),
  );
});

test("Toggle prints its label from inLabel, and a ButtonGroup joins them", () => {
  const html = fixture("tabs");
  expect(html).toContain(render(<Toggle name="pin" id="toggle-pin" value="on" inLabel="Pin" />));
  expect(html).toContain(render(<Toggle name="small" inSize="sm" inLabel="Small" />));
  expect(html).toContain(
    render(
      <ButtonGroup aria-label="Formatting" id="formatting">
        <Toggle name="bold" id="toggle-bold" value="on" defaultChecked inLabel="Bold" />
        <Toggle name="italic" id="toggle-italic" value="on" inLabel="Italic" />
        <Toggle name="underline" id="toggle-underline" value="on" inLabel="Underline" />
      </ButtonGroup>,
    ),
  );
});

test("ButtonGroup and InputGroup print the fixture's markup", () => {
  const html = fixture("tabs");
  expect(html).toContain(
    render(
      <ButtonGroup aria-label="Page" id="button-group">
        <Button id="group-first">Previous</Button>
        <Button>Today</Button>
        <Button id="group-last">Next</Button>
      </ButtonGroup>,
    ),
  );
  expect(html).toContain(
    render(
      <InputGroup id="input-group-unit">
        <Input name="weight" inputMode="decimal" aria-label="Weight" defaultValue="68" />
        <InputGroupText>kg</InputGroupText>
      </InputGroup>,
    ),
  );
});

test("Toast prints its title and its closing form from inTitle, open", () => {
  const html = fixture("toast");
  expect(html).toContain(
    render(
      <Toast inVariant="success" id="toast-success" inTitle="Campaign sent">
        <p>1,204 subscribers will get it in the next few minutes.</p>
      </Toast>,
    ),
  );
  expect(html).toContain(render(<Toast inDismiss="auto" id="toast-auto" inTitle="Copied" />));
  // Without a title it prints what it was given and nothing else. `open` can be taken away.
  expect(render(<Toast>Saved</Toast>)).toBe(
    normalise('<dialog class="in-toast" open>Saved</dialog>'),
  );
  expect(render(<Toast open={false}>Saved</Toast>)).toBe(
    normalise('<dialog class="in-toast">Saved</dialog>'),
  );
  expect(render(<Toaster inSide="top" />)).toBe(
    normalise(
      '<div class="in-toaster" role="region" aria-label="Notifications" data-side="top"></div>',
    ),
  );
});

test("Meter, ScrollArea and the info Alert print the fixture's markup", () => {
  expect(fixture("display")).toContain(
    render(
      <Meter
        min={0}
        max={100}
        low={25}
        high={75}
        optimum={10}
        value={12}
        aria-label="Storage used"
        id="meter"
      />,
    ),
  );
  expect(fixture("display")).toContain(
    render(
      <Alert inVariant="info" id="alert-info" inTitle="Scheduled for Friday">
        <p>You can still edit it until then.</p>
      </Alert>,
    ),
  );
  expect(fixture("scroll-area")).toContain(
    render(
      <ScrollArea id="scroll-short">
        <p>Short enough to need no scrolling.</p>
      </ScrollArea>,
    ),
  );
});

test("a group hears the control inside it: onInValueChange gets the value that was picked", () => {
  const seen: string[] = [];
  for (const group of [Tabs, Segmented]) {
    const element = group({ onInValueChange: (value) => seen.push(value) });
    const props = element.props as { onChange?: (event: { target: { value: string } }) => void };
    props.onChange?.({ target: { value: "team" } });
  }
  expect(seen).toEqual(["team", "team"]);
});

test("Toggle and Toast hand back true or false, and attach nothing until asked", () => {
  const seen: boolean[] = [];
  const toggle = Toggle({ onInCheckedChange: (checked) => seen.push(checked) });
  (
    toggle.props as { onChange?: (event: { currentTarget: { checked: boolean } }) => void }
  ).onChange?.({
    currentTarget: { checked: true },
  });
  const toast = Toast({ onInOpenChange: (open) => seen.push(open) });
  (toast.props as { onClose?: (event: { currentTarget: { open: boolean } }) => void }).onClose?.({
    currentTarget: { open: false },
  });
  expect(seen).toEqual([true, false]);
  expect((Tabs({}).props as { onChange?: unknown }).onChange).toBeUndefined();
  expect((Toast({}).props as { onClose?: unknown }).onClose).toBeUndefined();
});
