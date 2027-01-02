// The contract for the layout primitives and the components added with them:
// each generated React component prints exactly the markup in html/.
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import {
  Ambient,
  AspectRatio,
  Avatar,
  Badge,
  BottomNav,
  Button,
  Card,
  Carousel,
  Chat,
  ChatBubble,
  Container,
  DescriptionList,
  FileInput,
  Grid,
  Halo,
  Icon,
  Input,
  Navbar,
  NavbarMenu,
  NavbarToggle,
  NumberField,
  OtpField,
  Prose,
  Rating,
  Sidebar,
  SidebarGroup,
  SkipLink,
  Stack,
  Stat,
  StatChange,
  StatIcon,
  Step,
  Steps,
  Timeline,
  TimelineItem,
  Tree,
} from "../../generated/react/index.ts";
import { fixture, normalise } from "./html.ts";

const render = (element: ReactElement): string => normalise(renderToStaticMarkup(element));

test("Grid, Stack, Container and AspectRatio print their attributes from their props", () => {
  const html = fixture("layout");
  expect(html).toContain(
    render(
      <Grid inCols="4" inMin="none" inGap="sm" inAlign="center" id="grid-fixed">
        <Badge>One</Badge>
        <Badge>Two</Badge>
        <Badge>Three</Badge>
        <Badge>Four</Badge>
      </Grid>,
    ),
  );
  // A count with no selector of its own is printed as it is written.
  expect(html).toContain(
    render(
      <Grid inCols="8" inMin="none" inGap="sm" id="grid-eight">
        <Badge>One</Badge>
        <Badge>Two</Badge>
        <Badge>Three</Badge>
        <Badge>Four</Badge>
        <Badge>Five</Badge>
        <Badge>Six</Badge>
        <Badge>Seven</Badge>
        <Badge>Eight</Badge>
      </Grid>,
    ),
  );
  expect(html).toContain(
    render(
      <Stack inDirection="row" inGap="sm" inJustify="between" id="stack-row">
        <strong>Subscribers</strong>
        <Button>Export</Button>
      </Stack>,
    ),
  );
  expect(html).toContain(
    render(
      <Container inSize="sm" id="container">
        <p>A page of text or a form: no wider than is easy to read, and centred.</p>
      </Container>,
    ),
  );
  expect(html).toContain(render(<AspectRatio id="ratio" />));
  expect(html).toContain(render(<AspectRatio inRatio="4/3" id="ratio-photo" />));
  // Without a prop, the element alone, and a class of the consumer's is kept.
  expect(render(<Grid className="mine" />)).toBe(normalise('<div class="in-grid mine"></div>'));
  expect(render(<Stack inAlign="baseline" />)).toBe(
    normalise('<div class="in-stack" data-align="baseline"></div>'),
  );
});

test("Ambient and Halo print their attributes from their props, and a variable set in style", () => {
  const ambient = fixture("ambient");
  expect(ambient).toContain(
    render(
      <Ambient className="lit" id="ambient-color" style={{ "--in-ambient-color": "#18587a" }}>
        <h3>Tide Tapes</h3>
        <p>Field recordings from cold harbours, cut to cassette.</p>
      </Ambient>,
    ),
  );
  expect(ambient).toContain(
    render(
      <Ambient className="lit" inShape="beam" id="ambient-beam">
        <p>A beam: a straight shaft from corner to corner.</p>
      </Ambient>,
    ),
  );
  expect(ambient).toContain(
    render(
      <Ambient className="lit" inShape="spot" inTo="top-start" id="to-top-start">
        <p>To the top, at the start</p>
      </Ambient>,
    ),
  );
  expect(ambient).toContain(
    render(
      <Ambient className="lit" inMotion="still" id="ambient-still">
        <p>It does not drift.</p>
      </Ambient>,
    ),
  );
  const halo = fixture("halo");
  expect(halo).toContain(
    render(
      <Halo id="halo-button">
        <Button inVariant="primary">Upgrade</Button>
      </Halo>,
    ),
  );
  expect(halo).toContain(
    render(
      <Halo inShape="circle" id="halo-avatar">
        <Avatar inSize="lg" style={{ backgroundColor: "#b81fc0", color: "#fff" }}>
          OH
        </Avatar>
      </Halo>,
    ),
  );
  // Without a prop, the element alone.
  expect(render(<Ambient />)).toBe(normalise('<div class="in-ambient"></div>'));
  expect(render(<Halo />)).toBe(normalise('<div class="in-halo"></div>'));
});

test("Stat prints its label and its number from props, and StatChange its direction", () => {
  const html = fixture("content");
  expect(html).toContain(
    render(
      <Stat id="stat" inLabel="Subscribers" inValue="12,480">
        <p>
          <StatChange inTrend="up" id="stat-up">
            4.2%
          </StatChange>{" "}
          since last month
        </p>
      </Stat>,
    ),
  );
  expect(html).toContain(render(<Stat id="stat-plain" inLabel="Open rate" inValue="61%" />));
});

test("StatIcon prints a span hidden from a screen reader, with its tile and its place", () => {
  expect(fixture("content")).toContain(
    render(
      <Stat id="stat-icon-top" inLabel="Subscribers" inValue="12,480">
        <StatIcon inVariant="outline" inPosition="top">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z" />
          </svg>
        </StatIcon>
      </Stat>,
    ),
  );
});

test("DescriptionList, Timeline and Steps print the fixture's markup", () => {
  const html = fixture("content");
  expect(html).toContain(
    render(
      <DescriptionList inLayout="stacked" id="details-stacked">
        <dt>Email</dt>
        <dd>anna@example.com</dd>
        <dt>Joined</dt>
        <dd>March 2024</dd>
      </DescriptionList>,
    ),
  );
  expect(html).toContain(
    render(
      <TimelineItem
        inVariant="success"
        id="event-sent"
        inTitle="Campaign sent"
        inTime="Today, 09:00"
      >
        <p>1,204 subscribers got it.</p>
      </TimelineItem>,
    ),
  );
  expect(html).toContain(
    render(<TimelineItem id="event-scheduled" inTitle="Scheduled" inTime="Yesterday" />),
  );
  expect(render(<Timeline id="history" />)).toBe(
    normalise('<ol class="in-timeline" id="history"></ol>'),
  );
  expect(html).toContain(
    render(
      <Steps id="steps">
        <Step id="step-account" inTitle="Account" />
        <Step aria-current="step" id="step-plan" inTitle="Plan" />
        <Step id="step-payment" inTitle="Payment" />
      </Steps>,
    ),
  );
  expect(html).toContain(
    render(
      <Step
        id="step-import"
        inTitle="Import your list"
        inDescription="A CSV file, or paste the addresses."
      />,
    ),
  );
  expect(render(<Steps inOrientation="vertical" />)).toBe(
    normalise('<ol class="in-steps" data-orientation="vertical"></ol>'),
  );
});

test("Prose, Chat and Carousel print the fixture's markup", () => {
  const html = fixture("content");
  expect(render(<Prose id="article" />)).toBe(
    normalise('<div class="in-prose" id="article"></div>'),
  );
  expect(html).toContain(
    render(
      <ChatBubble id="bubble-theirs" inAuthor="Anna" inTime="10:42">
        <p>Did the digest go out?</p>
      </ChatBubble>,
    ),
  );
  expect(html).toContain(
    render(
      <ChatBubble inSide="end" id="bubble-mine">
        <p>It did, at nine. 1,204 people got it.</p>
      </ChatBubble>,
    ),
  );
  expect(html).toContain(
    render(
      <ChatBubble
        inVariant="typing"
        role="status"
        aria-label="Anna is writing"
        id="bubble-typing"
      />,
    ),
  );
  expect(render(<Chat role="log" />)).toBe(normalise('<div class="in-chat" role="log"></div>'));
  // A Carousel takes focus and is a region, unless the consumer says otherwise.
  expect(fixture("carousel")).toContain(
    render(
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
      </Carousel>,
    ),
  );
  expect(render(<Carousel inShow="auto" tabIndex={-1} />)).toBe(
    normalise('<div class="in-carousel" role="region" tabindex="-1" data-show="auto"></div>'),
  );
});

test("SkipLink, Navbar, Sidebar, Tree and BottomNav print the fixture's markup", () => {
  const html = fixture("navigation");
  expect(html).toContain(
    render(
      <SkipLink href="#skip-target" id="skip">
        Skip to content
      </SkipLink>,
    ),
  );
  // A NavbarMenu prints its button before itself and points it at its own id.
  expect(html).toContain(
    render(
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
      </Navbar>,
    ),
  );
  // Links in a plain nav, in a docked bar.
  expect(html).toContain(
    render(
      <Navbar inVariant="docked" id="navbar-plain">
        <a href="#navbar-plain" id="plain-brand">
          Acme
        </a>
        <nav aria-label="Pages">
          <a href="#navbar-plain" aria-current="page" id="plain-overview">
            Overview
          </a>
          <a href="#navbar-plain" id="plain-subscribers">
            Subscribers
          </a>
          <a href="#navbar-plain">Campaigns</a>
          <a href="#navbar-plain">Templates</a>
          <a href="#navbar-plain" id="plain-settings">
            Settings
          </a>
        </nav>
        <Button inSize="sm" id="plain-action">
          Sign out
        </Button>
      </Navbar>,
    ),
  );
  expect(html).toContain(
    render(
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
      </SidebarGroup>,
    ),
  );
  expect(render(<Sidebar aria-label="Workspace" inPosition="sticky" />)).toBe(
    normalise('<nav class="in-sidebar" aria-label="Workspace" data-position="sticky"></nav>'),
  );
  expect(render(<Navbar inPosition="sticky" />)).toBe(
    normalise('<header class="in-navbar" data-position="sticky"></header>'),
  );
  // Without a trigger a NavbarMenu is still the popover, with nothing to open it.
  expect(render(<NavbarMenu aria-label="Main" />)).toBe(
    normalise('<nav class="in-navbar-menu" popover="" aria-label="Main"></nav>'),
  );
  expect(render(<NavbarToggle aria-label="Sections" />)).toBe(
    normalise('<button class="in-navbar-toggle" type="button" aria-label="Sections"></button>'),
  );
  expect(render(<Tree aria-label="Files" />)).toBe(
    normalise('<ul class="in-tree" aria-label="Files"></ul>'),
  );
  expect(html).toContain(
    render(
      <BottomNav inVariant="docked" aria-label="Sections" id="bottom-docked">
        <a href="#bottom-docked" aria-current="page" id="docked-home">
          Home
        </a>
        <a href="#bottom-docked" id="docked-search">
          Search
        </a>
        <a href="#bottom-docked">Inbox</a>
        <a href="#bottom-docked">Profile</a>
      </BottomNav>,
    ),
  );
  // A size is the bar's alone: the places are written the same at each.
  for (const [inSize, word, label] of [
    ["lg", "large", "Large bar"],
    ["sm", "small", "Small bar"],
  ] as const) {
    expect(html).toContain(
      render(
        <BottomNav inSize={inSize} aria-label={label} id={`bottom-${word}`}>
          <a href={`#bottom-${word}`} aria-current="page" id={`${word}-home`}>
            <Icon inName="home" />
            Home
          </a>
          <a href={`#bottom-${word}`}>
            <Icon inName="search" />
            Search
          </a>
          <a href={`#bottom-${word}`} id={`${word}-inbox`}>
            <Icon inName="inbox" />
            Inbox
            <Badge id={`${word}-count`}>3</Badge>
          </a>
          <a href={`#bottom-${word}`}>
            <Icon inName="person" />
            Profile
          </a>
        </BottomNav>,
      ),
    );
  }
  // An icon in a place, and a count on one.
  expect(html).toContain(
    render(
      <a href="#bottom-nav" id="bottom-inbox">
        <Icon inName="inbox" />
        Inbox
        <Badge id="bottom-count">3</Badge>
      </a>,
    ),
  );
});

test("Icon prints a hidden span that names its icon", () => {
  const html = fixture("icon");
  expect(html).toContain(render(<Icon inName="search" id="icon" />));
  expect(html).toContain(render(<Icon inName="star" inSize="xl" id="icon-xl" />));
  expect(render(<Icon inName="home" />)).toBe(
    normalise('<span class="in-icon" aria-hidden="true" data-name="home"></span>'),
  );
  // @ts-expect-error a name the set does not have
  render(<Icon inName="unicorn" />);
});

test("FileInput, OtpField and Rating print the native input with its attributes", () => {
  const html = fixture("fields");
  expect(html).toContain(render(<FileInput aria-label="Avatar" id="file" />));
  expect(html).toContain(
    render(<FileInput inVariant="dropzone" multiple aria-label="Attachments" id="dropzone" />),
  );
  expect(html).toContain(
    render(<OtpField name="code" required aria-label="Verification code" id="code" />),
  );
  // The consumer's `maxLength` wins over the six cells it has without one.
  expect(html).toContain(
    render(<OtpField maxLength={4} name="pin" defaultValue="48" aria-label="PIN" id="pin" />),
  );
  expect(html).toContain(
    render(<Rating defaultValue="4" name="score" aria-label="Score" id="score" />),
  );
  expect(html).toContain(
    render(<Rating step="0.5" defaultValue="2.5" aria-label="Average score" id="score-half" />),
  );
  expect(html).toContain(
    render(<Rating max="10" defaultValue="7" disabled aria-label="Out of ten" id="score-ten" />),
  );
});

test("NumberField prints a button to either side of its input, pointed at the input", () => {
  expect(fixture("fields")).toContain(
    render(
      <NumberField id="seats-field" inDecrease="One seat fewer" inIncrease="One seat more">
        <Input
          type="number"
          id="seats"
          name="seats"
          defaultValue="2"
          min="1"
          max="10"
          aria-label="Seats"
        />
      </NumberField>,
    ),
  );
  // Without the names there are no buttons, and an input with no id is given one.
  const bare = render(
    <NumberField inIncrease="More">
      <Input type="number" />
    </NumberField>,
  );
  const id = /commandfor="([^"]+)"/.exec(bare)?.[1] ?? "";
  expect(id).not.toBe("");
  expect(bare).toContain(`id="${id}"`);
  expect(bare).not.toContain("--in-step-down");
});
