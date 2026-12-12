// The contract for the components added in 0.1.1: each generated Solid
// component prints exactly the markup in html/.
import { renderToString } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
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
} from "../../generated/solid/index.ts";
import { fixture, normalise } from "../unit/html.ts";

const render = (view: () => JSX.Element): string => normalise(renderToString(view));

test("Tab prints its label from inLabel, and TabPanel the panel after it", () => {
  const html = fixture("tabs");
  expect(html).toContain(
    render(() => (
      <>
        <Tab name="settings" id="tab-password" value="password" inLabel="Password" />
        <TabPanel id="panel-password">
          <p>Change it here. You stay signed in on this device.</p>
        </TabPanel>
      </>
    )),
  );
  expect(html).toContain(
    render(() => (
      <Tab name="settings" id="tab-account" value="account" checked inLabel="Account" />
    )),
  );
  expect(render(() => <Tab name="t" value="a" />)).toBe(
    normalise('<input class="in-tabs-radio" type="radio" name="t" value="a">'),
  );
  expect(render(() => <Tabs id="tabs" class="mine" />)).toBe(
    normalise('<div class="in-tabs mine" id="tabs"></div>'),
  );
});

test("Segmented and Segment print the fixture's markup", () => {
  expect(fixture("tabs")).toContain(
    render(() => (
      <Segmented aria-label="Billing period" inSize="sm" id="period">
        <Segment name="period" value="month" checked inLabel="Monthly" />
        <Segment name="period" value="year" inLabel="Yearly" />
        <Segment name="period" value="life" disabled inLabel="Lifetime" />
      </Segmented>
    )),
  );
});

test("Toggle, ButtonGroup and InputGroup print the fixture's markup", () => {
  const html = fixture("tabs");
  expect(html).toContain(
    render(() => <Toggle name="pin" id="toggle-pin" value="on" inLabel="Pin" />),
  );
  expect(html).toContain(render(() => <Toggle name="small" inSize="sm" inLabel="Small" />));
  expect(html).toContain(
    render(() => (
      <ButtonGroup aria-label="Page" id="button-group">
        <Button id="group-first">Previous</Button>
        <Button>Today</Button>
        <Button id="group-last">Next</Button>
      </ButtonGroup>
    )),
  );
  expect(html).toContain(
    render(() => (
      <InputGroup id="input-group-unit">
        <Input name="weight" inputmode="decimal" aria-label="Weight" value="68" />
        <InputGroupText>kg</InputGroupText>
      </InputGroup>
    )),
  );
});

test("Toast prints its title and its closing form from inTitle, open", () => {
  const html = fixture("toast");
  expect(html).toContain(
    render(() => (
      <Toast inVariant="success" id="toast-success" inTitle="Campaign sent">
        <p>1,204 subscribers will get it in the next few minutes.</p>
      </Toast>
    )),
  );
  expect(html).toContain(render(() => <Toast inDismiss="auto" id="toast-auto" inTitle="Copied" />));
  expect(render(() => <Toaster inSide="top" />)).toBe(
    normalise(
      '<div class="in-toaster" role="region" aria-label="Notifications" data-side="top"></div>',
    ),
  );
});

test("Meter, ScrollArea and the info Alert print the fixture's markup", () => {
  expect(fixture("display")).toContain(
    render(() => (
      <Meter
        min="0"
        max="100"
        low="25"
        high="75"
        optimum="10"
        value="12"
        aria-label="Storage used"
        id="meter"
      />
    )),
  );
  expect(fixture("display")).toContain(
    render(() => (
      <Alert inVariant="info" id="alert-info" inTitle="Scheduled for Friday">
        <p>You can still edit it until then.</p>
      </Alert>
    )),
  );
  expect(fixture("scroll-area")).toContain(
    render(() => (
      <ScrollArea id="scroll-short">
        <p>Short enough to need no scrolling.</p>
      </ScrollArea>
    )),
  );
});
