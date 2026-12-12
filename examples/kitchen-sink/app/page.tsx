// A Server Component, and the only page. There is no "use client" in this app.
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  ButtonGroup,
  Calendar,
  Card,
  Checkbox,
  ConfirmDialog,
  DatePicker,
  Dialog,
  DialogBody,
  DialogFooter,
  Drawer,
  Empty,
  HoverCard,
  Input,
  InputGroup,
  InputGroupText,
  Item,
  Kbd,
  Menu,
  MenuItem,
  MenuLink,
  Meter,
  Option,
  Pagination,
  Popover,
  Progress,
  ScrollArea,
  Segment,
  Segmented,
  Select,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Tab,
  Table,
  TableScroll,
  TabPanel,
  Tabs,
  Toast,
  Toaster,
  Toggle,
  Tooltip,
} from "inert-ui/react";
import { removeEveryone, removeSelected, startAgain } from "./actions";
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
  const sent = all().reduce((sum, s) => sum + s.messages, 0);

  return (
    <div className="app">
      {/* The side of the app: where you are, and how much of the plan is used. */}
      <aside className="side">
        <a className="brand" href="/">
          Letters
        </a>
        <nav aria-label="Main">
          <a href="/" aria-current="page">
            Subscribers
          </a>
          <a href="#newsletters">Newsletters</a>
          <a href="#segments">Segments</a>
          <a href="#settings">Settings</a>
        </nav>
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
        <header className="top row">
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

          <span className="push" />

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
        </header>

        <main>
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
                  <TableScroll tabIndex={0} role="region" aria-label="Subscribers">
                    <Table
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
                      defaultChecked={one(query, "tab") !== "activity"}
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
                        {ACTIVITY.map(([what, when]) => (
                          <Item key={what} inTitle={what} inDescription={when} />
                        ))}
                      </ScrollArea>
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
              <section>
                <h2>Next newsletter</h2>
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
                <h2>Team</h2>
                <div role="list">
                  <Item role="listitem" inTitle="Marta Zielińska" inDescription="marta@example.com">
                    <Avatar inSize="sm">MZ</Avatar>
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
      </div>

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
