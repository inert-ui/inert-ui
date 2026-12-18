// A Server Component, and the only page. There is no "use client" in this app.
import {
  Accordion,
  Alert,
  Ambient,
  AspectRatio,
  Avatar,
  Badge,
  BottomNav,
  Breadcrumb,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  Carousel,
  Chat,
  ChatBubble,
  Checkbox,
  ConfirmDialog,
  Container,
  DatePicker,
  DescriptionList,
  Dialog,
  DialogBody,
  DialogFooter,
  Drawer,
  Empty,
  FileInput,
  Grid,
  Halo,
  HoverCard,
  Icon,
  Input,
  InputGroup,
  InputGroupText,
  Item,
  Kbd,
  Menu,
  MenuItem,
  MenuLink,
  Meter,
  Navbar,
  NavbarMenu,
  NavbarToggle,
  NumberField,
  Option,
  OtpField,
  Pagination,
  Popover,
  Progress,
  Prose,
  Rating,
  ScrollArea,
  Segment,
  Segmented,
  Select,
  Separator,
  Sidebar,
  SidebarGroup,
  Skeleton,
  SkipLink,
  Slider,
  Spinner,
  Stack,
  Stat,
  StatChange,
  StatIcon,
  Step,
  Steps,
  Switch,
  Tab,
  Table,
  TableScroll,
  TabPanel,
  Tabs,
  Timeline,
  TimelineItem,
  Toast,
  Toaster,
  Toggle,
  Tooltip,
  Tree,
} from "inert-ui/react";
import { removeEveryone, removeOne, removeSelected, startAgain } from "./actions";
import { AddForm } from "./add-form";
import { all, isPlan, PLAN_NOTES, PLANS } from "./store";

type Query = Record<string, string | string[] | undefined>;
const one = (query: Query, name: string): string => {
  const value = query[name];
  return (Array.isArray(value) ? value[0] : value) ?? "";
};

const many = (query: Query, name: string): string[] => {
  const value = query[name];
  return Array.isArray(value) ? value : value ? [value] : [];
};

/** What happened lately, for a list long enough to scroll. */
const ACTIVITY: [what: string, when: string][] = [
  ["Welcome series sent", "Today, 09:00"],
  ["Anna Kowalska joined", "Yesterday"],
  ["Weekly digest sent", "Monday"],
  ["Jan Nowak changed plan to Pro", "Monday"],
  ["List imported: 240 addresses", "Last week"],
  ["Segment created: Active this month", "Last week"],
  ["Piotr Wiśniewski invited", "Two weeks ago"],
  ["Workspace created", "A month ago"],
];

const ERRORS: Record<string, string> = {
  taken: "That address is already on the list.",
  missing: "Fill in a name, an email address and a plan.",
};

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const q = one(query, "q").toLowerCase();
  const plans = many(query, "plan").filter(isPlan);
  const activeOnly = one(query, "active") === "1";
  const descending = one(query, "dir") === "desc";
  const since = one(query, "since");
  const least = Number(one(query, "least")) || 0;
  const error = ERRORS[one(query, "add-error")];
  const often = one(query, "often");
  const days = many(query, "day");

  const subscribers = all()
    .filter((s) => s.name.toLowerCase().includes(q))
    .filter((s) => plans.length === 0 || plans.includes(s.plan))
    .filter((s) => !activeOnly || s.active)
    .filter((s) => !since || s.joined >= since)
    .filter((s) => s.messages >= least)
    .sort((a, b) => a.name.localeCompare(b.name) * (descending ? -1 : 1));
  const everyone = all();
  const sent = everyone.reduce((sum, s) => sum + s.messages, 0);

  return (
    <div className="app">
      {/* The first thing the Tab key reaches. It is off the screen until then. */}
      <SkipLink href="#main">Skip to the list</SkipLink>

      {/* The side of the app: where you are, and how much of the plan is used. */}
      <aside className="side">
        <a className="brand" href="/">
          Letters
        </a>
        {/* On a phone the same four links are along the bottom, in a BottomNav. */}
        <Sidebar aria-label="Main">
          {/* A link starts with its icon. The icons are the library's own, drawn by its stylesheet. */}
          <SidebarGroup inLabel="Audience">
            <a href="/" aria-current="page">
              <Icon inName="group" />
              Subscribers
            </a>
            <a href="#segments">
              <Icon inName="filter_list" />
              Segments
            </a>
          </SidebarGroup>
          <SidebarGroup inLabel="Messages">
            <a href="#newsletters">
              <Icon inName="mail" />
              Newsletters
            </a>
            <a href="#settings">
              <Icon inName="settings" />
              Settings
            </a>
          </SidebarGroup>
        </Sidebar>
        <Card inTitle="Pro plan" inDescription="20,000 messages a month, 5 seats.">
          <Progress value={sent} max={20000} aria-label="Messages sent this month" />
          <p className="muted">{sent.toLocaleString("en")} of 20,000 messages sent this month.</p>
          {/* A known amount in a known range. Past `high` the browser calls it poor, and the bar says so. */}
          <Meter value={3} max={5} low={3} high={4} optimum={1} aria-label="Seats taken" />
          <p className="muted">3 of 5 seats taken.</p>
          <footer>
            <Button inVariant="link">Compare</Button>
            <Button inVariant="secondary">Upgrade</Button>
          </footer>
        </Card>
      </aside>

      <div className="screen">
        {/* One row at any width, against the top of the screen. While the bar is
            wide its links are in it. On a narrow one they are behind the menu
            button, in a popover the browser opens. */}
        <Navbar className="top" inVariant="docked">
          <NavbarMenu aria-label="About this example" inTrigger={<NavbarToggle />}>
            <a href="https://inertui.dev/docs/kitchen-sink/">About this screen</a>
            <a href="https://github.com/inert-ui/inert-ui/tree/main/examples/kitchen-sink">
              Source
            </a>
          </NavbarMenu>

          {/* The shortest Calendar: this month, no arrows and no form. Picking a
              day ticks its radio in the page, and nothing is sent or reloaded. */}
          <Popover inTrigger={<Button inVariant="ghost">Calendar</Button>}>
            <Calendar aria-label="Pick a day" />
          </Popover>
          <Popover inTrigger={<Button inVariant="ghost">What is this?</Button>}>
            <p>
              <strong>Every inert-ui component, in one screen.</strong>
            </p>
            <p>The page is a Server Component and the forms are server actions.</p>
          </Popover>

          {/* A Dialog from the edge of the screen. The keys are the browser's own. */}
          <Drawer
            closedby="any"
            inTrigger={<Button inVariant="outline">Shortcuts</Button>}
            inTitle="Keyboard shortcuts"
            inDescription="None of them is added by this page."
          >
            <DialogBody>
              <Item inTitle="Close a dialog, a menu or a popover">
                <Kbd>Esc</Kbd>
              </Item>
              <Item inTitle="Move to the next control">
                <Kbd>Tab</Kbd>
              </Item>
              <Item inTitle="Tick a checkbox or a switch">
                <Kbd>Space</Kbd>
              </Item>
              <Item inTitle="Send the form you are in">
                <Kbd>Enter</Kbd>
              </Item>
            </DialogBody>
          </Drawer>

          {/* A conversation. The last bubble is someone still writing. */}
          <Drawer
            closedby="any"
            inTrigger={<Button inVariant="ghost">Team chat</Button>}
            inTitle="Team chat"
            inDescription="Nothing here is sent. It shows the bubbles."
          >
            <DialogBody>
              <Chat>
                <ChatBubble inAuthor="Marta" inTime="10:42">
                  <p>Did the weekly digest go out?</p>
                </ChatBubble>
                <ChatBubble inSide="end" aria-label="You">
                  <p>It did, at nine. {sent.toLocaleString("en")} messages so far this month.</p>
                </ChatBubble>
                <ChatBubble inVariant="typing" role="status" aria-label="Marta is writing" />
              </Chat>
            </DialogBody>
          </Drawer>
        </Navbar>

        <main id="main" tabIndex={-1}>
          {/* The last item is this page. The two in the middle open from a menu. */}
          <Breadcrumb
            inItems={[
              { content: "Home", href: "/" },
              {
                collapsed: [
                  { content: "Workspace", href: "/" },
                  { content: "Audience", href: "/" },
                ],
              },
              { content: "Lists", href: "/" },
              "Subscribers",
            ]}
          />

          {/* The top of the page, lit from its first corner. With no picture and no colour the light is the accent. */}
          <Ambient className="lead" inShape="wash">
            <header className="row">
              <h1>Subscribers</h1>
              <span className="push" />

              <Menu inTrigger={<Button>Options</Button>}>
                <MenuLink href="#import">Import a list</MenuLink>
                <MenuLink href="#export">Export as CSV</MenuLink>
                {/* The item sends a form of its own, to a server action. */}
                <MenuItem action={startAgain}>Start again</MenuItem>
                <Separator />
                {/* A trigger that lives elsewhere points at its dialog by hand. */}
                <MenuItem inVariant="danger" commandfor="clear" command="show-modal">
                  Remove everyone
                </MenuItem>
              </Menu>

              {/* The Dialog takes its trigger and writes the ids itself. The page behind is blurred. */}
              <Dialog
                closedby="any"
                inBackdrop="blur"
                inTrigger={<Button inVariant="primary">Add subscriber</Button>}
                inTitle="Add subscriber"
                inDescription="They get a confirmation message first."
              >
                <DialogBody>
                  <AddForm id="new" />
                </DialogBody>
                <DialogFooter>
                  <form method="dialog">
                    <Button>Cancel</Button>
                  </form>
                  <Button type="submit" inVariant="primary" form="new">
                    Add
                  </Button>
                </DialogFooter>
              </Dialog>
            </header>

            {/* Three across with room, fewer without: the Grid drops a column when one would be too narrow. */}
            <Grid inCols="3">
              <Card>
                <Stat inLabel="On the list" inValue={everyone.length.toLocaleString("en")}>
                  <StatIcon inPosition="end">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z" />
                    </svg>
                  </StatIcon>
                  <p>
                    <StatChange inTrend="up">{everyone.filter((s) => s.active).length}</StatChange>{" "}
                    read the last message
                  </p>
                </Stat>
              </Card>
              <Card>
                <Stat inLabel="Messages this month" inValue={sent.toLocaleString("en")}>
                  <p>of 20,000 in the plan</p>
                </Stat>
              </Card>
              <Card>
                <Stat
                  inLabel="Not reading"
                  inValue={everyone.filter((s) => !s.active).length.toLocaleString("en")}
                >
                  <p>
                    <StatChange inTrend="down">0</StatChange> fewer than last month
                  </p>
                </Stat>
              </Card>
            </Grid>
          </Ambient>

          <Alert inTitle="The list is kept in the server's memory">
            <p>It starts again when the server does, or from Start again in the Options menu.</p>
          </Alert>

          {error ? (
            <section className="note" aria-labelledby="again-title">
              <h2 id="again-title">That did not go through</h2>
              <AddForm
                id="retry"
                name={one(query, "add-name")}
                email={one(query, "add-email")}
                plan={one(query, "add-plan")}
                error={error}
              />
              <div className="row">
                <Button type="submit" inVariant="primary" form="retry">
                  Add
                </Button>
                {/* The class alone works on a link: layer 1, next to the components. */}
                <a className="in-button" href="/">
                  Cancel
                </a>
              </div>
            </section>
          ) : null}

          <div className="columns">
            <div className="stack">
              <section aria-label="The list">
                {/* A plain GET form. The server filters; the address bar keeps the state. */}
                <form className="row" action="/">
                  <Input
                    type="search"
                    name="q"
                    placeholder="Search by name"
                    aria-label="Search by name"
                    defaultValue={one(query, "q")}
                  />
                  {/* Several values, and still a plain form field: one checkbox for each
              option, under one name. The closed control counts what is ticked. */}
                  <Select name="plan" inMultiple inLabel="Plan" defaultValue={plans}>
                    <Option value="free">Free</Option>
                    <Option value="pro">
                      Pro <small>For teams</small>
                    </Option>
                    <Option value="team">
                      Team <Badge>Popular</Badge>
                    </Option>
                  </Select>
                  {/* One value: the browser's own select, styled where it allows. */}
                  <Select name="dir" aria-label="Order" defaultValue={descending ? "desc" : "asc"}>
                    <Option value="asc">Name, A to Z</Option>
                    <Option value="desc">
                      Name, Z to A <small>Reversed</small>
                    </Option>
                  </Select>
                  {/* The browser's own calendar, and a range input: both plain form fields. */}
                  <DatePicker name="since" aria-label="Joined since" defaultValue={since} />
                  <Slider
                    name="least"
                    min="0"
                    max="20000"
                    step="1000"
                    aria-label="At least this many messages"
                    defaultValue={least}
                  />
                  <Switch
                    name="active"
                    value="1"
                    defaultChecked={activeOnly}
                    inLabel="Active only"
                  />
                  <Button type="submit">Filter</Button>
                </form>

                <form id="selected" action={removeSelected} />
                <div className="panel">
                  {/* A press anywhere on a row ticks its checkbox: the checkbox is laid under
                      the row, and no handler listens. On a phone every row is a card. */}
                  <TableScroll tabIndex={0} role="region" aria-label="Subscribers">
                    <Table
                      inMobile="cards"
                      inBody={subscribers}
                      inHead={[
                        {
                          content: "Select",
                          hideLabel: true,
                          cell: (s) => (
                            <Checkbox
                              name="ids"
                              value={s.id}
                              form="selected"
                              aria-label={`Select ${s.name}`}
                            />
                          ),
                        },
                        {
                          content: "Name",
                          sort: descending ? "descending" : "ascending",
                          href: `?dir=${descending ? "asc" : "desc"}`,
                          rowHeader: true,
                          cell: (s) => s.name,
                        },
                        {
                          content: "Plan",
                          // A link that filters by the plan. Hovering it shows what the plan gives.
                          cell: (s) => (
                            <HoverCard
                              inTrigger={<a href={`?plan=${s.plan}`}>{PLANS[s.plan]}</a>}
                              inTitle={PLANS[s.plan]}
                              inSubtitle={`${s.name} joined on ${s.joined}`}
                            >
                              {PLAN_NOTES[s.plan]}
                            </HoverCard>
                          ),
                        },
                        {
                          content: "Messages",
                          align: "end",
                          cell: (s) => s.messages.toLocaleString("en"),
                        },
                        {
                          content: "Status",
                          cell: (s) => <Badge>{s.active ? "Active" : "Paused"}</Badge>,
                        },
                        {
                          // What can be done with one row. The column stays in view while a
                          // wide table scrolls sideways, and a press on it never ticks the row.
                          content: "Actions",
                          hideLabel: true,
                          actions: true,
                          cell: (s) => (
                            <>
                              <a className="in-button" data-size="sm" href={`mailto:${s.email}`}>
                                Email
                              </a>
                              <form action={removeOne}>
                                <input type="hidden" name="id" value={s.id} />
                                <Button
                                  type="submit"
                                  inSize="sm"
                                  inVariant="danger"
                                  aria-label={`Remove ${s.name}`}
                                >
                                  Remove
                                </Button>
                              </form>
                            </>
                          ),
                        },
                      ]}
                    />
                  </TableScroll>
                  {subscribers.length === 0 ? (
                    <Empty
                      inTitle="Nobody matches"
                      inDescription="Try a shorter search, or fewer filters."
                    >
                      <a className="in-button" href="/">
                        Clear the filters
                      </a>
                    </Empty>
                  ) : null}
                  <div className="row foot">
                    <span className="muted">
                      {subscribers.length} of {all().length}
                    </span>
                    <Tooltip inTrigger="?" inTriggerLabel="About the count">
                      Only those that match the search and the filters are shown.
                    </Tooltip>
                    <span className="push" />
                    <Button type="submit" form="selected">
                      Remove selected
                    </Button>
                  </div>
                </div>
              </section>

              <section id="settings">
                <h2>Settings</h2>
                {/* The tabs are radios, so the form sends which one is open, and the
                    server prints the page back with that tab open. */}
                <form className="panel settings" action="/#settings">
                  <Tabs>
                    <Tab
                      name="tab"
                      value="sending"
                      defaultChecked={!["activity", "sign-in"].includes(one(query, "tab"))}
                      inLabel="Sending"
                    />
                    <TabPanel>
                      <div className="stack">
                        {/* An input with what is not typed joined to its end. */}
                        <InputGroup>
                          <Input
                            name="sender"
                            aria-label="Sender address"
                            defaultValue={one(query, "sender") || "hello"}
                          />
                          <InputGroupText>@letters.example</InputGroupText>
                        </InputGroup>
                        {/* Its step buttons are commands, which need the optional script. This
                            app loads none, so it leaves them out and the browser's arrows stay. */}
                        <NumberField>
                          <Input
                            type="number"
                            name="limit"
                            aria-label="Messages a day, at most"
                            defaultValue={one(query, "limit") || "500"}
                            min="100"
                            max="2000"
                            step="100"
                          />
                        </NumberField>
                        {/* One of a few: a radio group, with a thumb that slides to the one picked. */}
                        <Segmented aria-label="How often">
                          <Segment
                            name="often"
                            value="daily"
                            defaultChecked={often === "daily"}
                            inLabel="Daily"
                          />
                          <Segment
                            name="often"
                            value="weekly"
                            defaultChecked={often !== "daily" && often !== "monthly"}
                            inLabel="Weekly"
                          />
                          <Segment
                            name="often"
                            value="monthly"
                            defaultChecked={often === "monthly"}
                            inLabel="Monthly"
                          />
                        </Segmented>
                        {/* Buttons that stay pressed are checkboxes, joined into one. */}
                        <ButtonGroup aria-label="Send on">
                          {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => (
                            <Toggle
                              key={day}
                              name="day"
                              value={day}
                              defaultChecked={days.length ? days.includes(day) : day === "Tue"}
                              inLabel={day}
                            />
                          ))}
                        </ButtonGroup>
                        <div className="row">
                          <Button type="submit">Save settings</Button>
                        </div>
                      </div>
                    </TabPanel>
                    <Tab
                      name="tab"
                      value="activity"
                      defaultChecked={one(query, "tab") === "activity"}
                      inLabel="Activity"
                    />
                    <TabPanel>
                      {/* The browser's own scrolling. The edges fade while there is more past them. */}
                      <ScrollArea tabIndex={0} role="region" aria-label="Activity">
                        <Timeline>
                          {ACTIVITY.map(([what, when], index) => (
                            <TimelineItem
                              key={what}
                              inTitle={what}
                              inTime={when}
                              inVariant={index === 0 ? "success" : undefined}
                            />
                          ))}
                        </Timeline>
                      </ScrollArea>
                    </TabPanel>
                    <Tab
                      name="tab"
                      value="sign-in"
                      defaultChecked={one(query, "tab") === "sign-in"}
                      inLabel="Sign-in"
                    />
                    <TabPanel>
                      <Stack inAlign="start">
                        <p className="muted">
                          The code from your authenticator app. It is one input, drawn as six cells.
                        </p>
                        <OtpField name="code" aria-label="Sign-in code" />
                        <Button type="submit">Check the code</Button>
                      </Stack>
                    </TabPanel>
                  </Tabs>
                </form>
              </section>

              <section>
                <h2>Questions</h2>
                {/* One open at a time: the questions share a name the Accordion makes. */}
                <Accordion
                  inExclusive
                  inItems={[
                    {
                      summary: "How much of this page is a client component?",
                      content: (
                        <p>
                          None of it. The dialogs, the menu, the select and these questions are
                          HTML.
                        </p>
                      ),
                      open: true,
                    },
                    {
                      summary: "What happens when I press Add subscriber?",
                      content: (
                        <p>
                          The browser opens a modal dialog, moves focus into it and gives it back
                          when you close it.
                        </p>
                      ),
                    },
                    {
                      summary: "Where does the email error come from?",
                      content: (
                        <p>
                          The browser refuses an address that is not one. Whether the address is
                          already on the list is checked by a server action, and shown in the same
                          place.
                        </p>
                      ),
                    },
                  ]}
                />
              </section>
            </div>

            {/* Beside the list: what goes out next, and who is on the team. */}
            <aside className="rail">
              <section id="newsletters">
                <h2>Next newsletter</h2>
                {/* Names and their values, lined up. */}
                <DescriptionList>
                  <div>
                    <dt>Subject</dt>
                    <dd>The December digest</dd>
                  </div>
                  <div>
                    <dt>To</dt>
                    <dd>Everyone on the list</dd>
                  </div>
                </DescriptionList>
                {/* A radio for each day, so the date is a plain form field. The arrows
            are links to the month before and after. */}
                <form className="row" action="/">
                  <Calendar
                    name="send"
                    aria-label="Send on"
                    defaultValue={one(query, "send") || undefined}
                    inMonth={one(query, "month") || undefined}
                    inMonthHref={(month) => `?month=${month}`}
                    required
                  />
                  <Button type="submit">Schedule</Button>
                </form>
              </section>

              <section>
                <h2>Getting started</h2>
                {/* Only the current step is marked. The stylesheet draws the ones before it as done. */}
                <Steps inOrientation="vertical">
                  <Step inTitle="Import a list" inDescription="A CSV file is enough." />
                  <Step
                    inTitle="Write the first message"
                    inDescription="Start from a template."
                    aria-current="step"
                  />
                  <Step inTitle="Send it" inDescription="Now, or on a day you pick." />
                </Steps>
              </section>

              <section>
                <h2>Templates</h2>
                {/* Two at a time, and the rest a swipe away. Each box keeps its shape. */}
                <Carousel inShow="2" aria-label="Templates">
                  {["Digest", "Welcome", "Offer", "Receipt"].map((name) => (
                    <AspectRatio key={name} inRatio="4/3" className="template">
                      {name}
                    </AspectRatio>
                  ))}
                </Carousel>
              </section>

              <section id="segments">
                <h2>Segments</h2>
                {/* A list of lists. A branch is a <details>, so it opens by itself. */}
                <Tree aria-label="Segments">
                  <li>
                    <details open>
                      <summary>Everyone</summary>
                      <ul>
                        <li>
                          <a href="/?active=1">Reading</a>
                        </li>
                        <li>
                          <details>
                            <summary>By plan</summary>
                            <ul>
                              {Object.entries(PLANS).map(([plan, name]) => (
                                <li key={plan}>
                                  <a href={`/?plan=${plan}`}>The {name} plan</a>
                                </li>
                              ))}
                            </ul>
                          </details>
                        </li>
                      </ul>
                    </details>
                  </li>
                </Tree>
              </section>

              <section id="import">
                <h2>Import a list</h2>
                {/* The native file input. A file dropped anywhere on it is taken. */}
                <form action="/">
                  <FileInput
                    inVariant="dropzone"
                    name="list"
                    accept=".csv"
                    aria-label="A CSV file of addresses"
                  />
                  <Button type="submit">Import</Button>
                </form>
              </section>

              <section>
                <h2>How is it going?</h2>
                {/* A range input drawn as stars. The form sends the number. */}
                <form action="/">
                  <Rating
                    name="score"
                    defaultValue={one(query, "score") || "4"}
                    aria-label="Your score, out of five"
                  />
                  <Button type="submit">Send the score</Button>
                </form>
              </section>

              <section>
                <h2>Team</h2>
                <div role="list">
                  <Item role="listitem" inTitle="Marta Zielińska" inDescription="marta@example.com">
                    {/* A ring in the picture's own colour. Nothing is passed in: it reads the pixels. */}
                    <Halo inShape="circle" className="owner">
                      <Avatar inSize="sm">MZ</Avatar>
                    </Halo>
                    <Badge>Owner</Badge>
                  </Item>
                  {/* The text beside it says what is going on, so the spinner is not read as well. */}
                  <Item
                    role="listitem"
                    inTitle="Piotr Wiśniewski"
                    inDescription="Invited, waiting for an answer"
                  >
                    <Spinner aria-hidden="true" />
                  </Item>
                  <Item
                    role="listitem"
                    inTitle="A free seat"
                    inDescription="Invite someone to fill it."
                  >
                    <Skeleton style={{ inlineSize: "6rem" }} />
                  </Item>
                </div>
                <Pagination aria-label="Team pages">
                  <a href="/" aria-current="page">
                    1
                  </a>
                </Pagination>
              </section>
            </aside>
          </div>
        </main>

        <footer className="foot">
          <Container inSize="full">
            {/* Plain elements, styled as text. The variable makes it small print. */}
            <Prose style={{ "--in-prose-size": "var(--in-text-sm)", "--in-prose-width": "none" }}>
              <p>
                Every <a href="https://inertui.dev/docs/components/">inert-ui component</a> on one
                screen. The page is a Server Component, and <code>app/</code> holds no client
                component.
              </p>
            </Prose>
          </Container>
        </footer>
      </div>

      {/* The same four places as the Sidebar, where a thumb reaches. Shown on a narrow screen only. */}
      <BottomNav aria-label="Main">
        <a href="/" aria-current="page">
          <Icon inName="group" />
          Subscribers
        </a>
        <a href="#segments">
          <Icon inName="filter_list" />
          Segments
        </a>
        <a href="#newsletters">
          <Icon inName="mail" />
          Newsletters
        </a>
        <a href="#settings">
          <Icon inName="settings" />
          Settings
        </a>
      </BottomNav>

      {/* What the last action did. The server prints each toast open, and its
          button closes it with no script. */}
      <Toaster role="status">
        {one(query, "added") ? (
          <Toast inVariant="success" inTitle={`${one(query, "added")} was added.`} />
        ) : null}
        {one(query, "removed") ? <Toast inTitle={`Removed: ${one(query, "removed")}.`} /> : null}
        {one(query, "send") ? (
          <Toast
            inVariant="info"
            inTitle={`The next newsletter goes out on ${one(query, "send")}.`}
          />
        ) : null}
        {often ? <Toast inVariant="success" inTitle="Settings saved." /> : null}
      </Toaster>

      {/* One question, two buttons, and a server action behind the second. */}
      <ConfirmDialog
        id="clear"
        inTitle="Remove everyone?"
        inDescription={`All ${all().length} subscribers are removed. This can't be undone.`}
        inConfirmLabel="Remove"
        inVariant="danger"
        action={removeEveryone}
      />
    </div>
  );
}
