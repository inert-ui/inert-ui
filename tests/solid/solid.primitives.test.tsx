// The contract for the layout primitives and the components added with them:
// each generated Solid component prints exactly the markup in html/.
import { renderToString } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { expect, test } from "vitest";
import {
  Ambient,
  Badge,
  Button,
  Card,
  Carousel,
  ChatBubble,
  Grid,
  Halo,
  Icon,
  Input,
  Navbar,
  NavbarMenu,
  NavbarToggle,
  NumberField,
  OtpField,
  Rating,
  SidebarGroup,
  Stat,
  StatChange,
  StatIcon,
  Step,
  Steps,
  TimelineItem,
} from "../../generated/solid/index.ts";
import { fixture, normalise } from "../unit/html.ts";

const render = (view: () => JSX.Element): string => normalise(renderToString(view));

test("Grid prints its attributes from its props", () => {
  expect(fixture("layout")).toContain(
    render(() => (
      <Grid inCols="4" inMin="none" inGap="sm" inAlign="center" id="grid-fixed">
        <Badge>One</Badge>
        <Badge>Two</Badge>
        <Badge>Three</Badge>
        <Badge>Four</Badge>
      </Grid>
    )),
  );
  // A count with no selector of its own is printed as it is written.
  expect(fixture("layout")).toContain(
    render(() => (
      <Grid inCols="8" inMin="none" inGap="sm" id="grid-eight">
        <Badge>One</Badge>
        <Badge>Two</Badge>
        <Badge>Three</Badge>
        <Badge>Four</Badge>
        <Badge>Five</Badge>
        <Badge>Six</Badge>
        <Badge>Seven</Badge>
        <Badge>Eight</Badge>
      </Grid>
    )),
  );
});

test("Ambient prints a variable set in style, and Halo its shape", () => {
  expect(fixture("ambient")).toContain(
    render(() => (
      <Ambient class="lit" id="ambient-color" style={{ "--in-ambient-color": "#18587a" }}>
        <h3>Tide Tapes</h3>
        <p>Field recordings from cold harbours, cut to cassette.</p>
      </Ambient>
    )),
  );
  expect(fixture("ambient")).toContain(
    render(() => (
      <Ambient class="lit" inShape="spot" inTo="top-start" id="to-top-start">
        <p>To the top, at the start</p>
      </Ambient>
    )),
  );
  expect(render(() => <Halo inShape="circle" />)).toBe(
    normalise('<div class="in-halo" data-shape="circle"></div>'),
  );
});

test("Stat, TimelineItem, Step and ChatBubble print their headers from props", () => {
  const html = fixture("content");
  expect(html).toContain(
    render(() => (
      <Stat id="stat-icon-top" inLabel="Subscribers" inValue="12,480">
        <StatIcon inVariant="outline" inPosition="top">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z" />
          </svg>
        </StatIcon>
      </Stat>
    )),
  );
  expect(html).toContain(
    render(() => (
      <Stat id="stat" inLabel="Subscribers" inValue="12,480">
        <p>
          <StatChange inTrend="up" id="stat-up">
            4.2%
          </StatChange>{" "}
          since last month
        </p>
      </Stat>
    )),
  );
  expect(html).toContain(
    render(() => (
      <TimelineItem
        inVariant="success"
        id="event-sent"
        inTitle="Campaign sent"
        inTime="Today, 09:00"
      >
        <p>1,204 subscribers got it.</p>
      </TimelineItem>
    )),
  );
  expect(html).toContain(
    render(() => (
      <Steps id="steps">
        <Step id="step-account" inTitle="Account" />
        <Step aria-current="step" id="step-plan" inTitle="Plan" />
        <Step id="step-payment" inTitle="Payment" />
      </Steps>
    )),
  );
  expect(html).toContain(
    render(() => (
      <ChatBubble id="bubble-theirs" inAuthor="Anna" inTime="10:42">
        <p>Did the digest go out?</p>
      </ChatBubble>
    )),
  );
});

test("NavbarMenu prints its button before itself and points it at its own id", () => {
  expect(fixture("navigation")).toContain(
    render(() => (
      <Navbar id="navbar">
        <a href="#navbar" id="nav-brand">
          Acme
        </a>
        <NavbarMenu id="nav-menu" aria-label="Main" inTrigger={<NavbarToggle id="nav-toggle" />}>
          <a href="#navbar" aria-current="page" id="nav-overview">
            Overview
          </a>
          <a href="#navbar" id="nav-subscribers">
            Subscribers
          </a>
          <a href="#navbar">Campaigns</a>
          <a href="#navbar" id="nav-settings">
            Settings
          </a>
        </NavbarMenu>
        <search>
          <Icon inName="search" />
          <Input type="search" name="q" placeholder="Search" aria-label="Search" id="nav-search" />
        </search>
        <Button inSize="sm" id="nav-action">
          Sign out
        </Button>
      </Navbar>
    )),
  );
});

test("SidebarGroup prints its label, and a Carousel takes focus", () => {
  expect(fixture("navigation")).toContain(
    render(() => (
      <SidebarGroup id="side-audience" inLabel="Audience">
        <a href="#sidebar" aria-current="page" id="side-subscribers">
          <Icon inName="group" />
          Subscribers
          <Badge id="side-count">1,204</Badge>
        </a>
        <a href="#sidebar" id="side-segments">
          <Icon inName="filter_list" />
          Segments
        </a>
      </SidebarGroup>
    )),
  );
  expect(fixture("carousel")).toContain(
    render(() => (
      <Carousel aria-label="Plans" id="carousel">
        <Card id="slide-1">
          <p>Starter: 1,000 messages a month.</p>
        </Card>
        <Card id="slide-2">
          <p>Pro: 20,000 messages a month.</p>
        </Card>
        <Card id="slide-3">
          <p>Scale: as many as you send.</p>
        </Card>
      </Carousel>
    )),
  );
});

test("OtpField, Rating and NumberField print the fixture's markup", () => {
  const html = fixture("fields");
  expect(html).toContain(
    render(() => <OtpField name="code" required aria-label="Verification code" id="code" />),
  );
  expect(html).toContain(
    render(() => <OtpField maxlength="4" name="pin" value="48" aria-label="PIN" id="pin" />),
  );
  expect(html).toContain(
    render(() => <Rating value="4" name="score" aria-label="Score" id="score" />),
  );
  expect(html).toContain(
    render(() => (
      <NumberField id="seats-field" inDecrease="One seat fewer" inIncrease="One seat more">
        <Input
          type="number"
          id="seats"
          name="seats"
          value="2"
          min="1"
          max="10"
          aria-label="Seats"
        />
      </NumberField>
    )),
  );
});
