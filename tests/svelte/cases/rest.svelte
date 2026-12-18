<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script lang="ts">
  import {
    Accordion,
    Button,
    Checkbox,
    Choice,
    Details,
    DetailsContent,
    Fieldset,
    Menu,
    MenuItem,
    MenuLink,
    Popover,
    Radio,
    Select,
    Separator,
    Switch,
    Table,
    TableScroll,
    Tooltip,
  } from "../../../generated/svelte/index.ts";

  const plans = [
    ["Free", "1", "0"],
    ["Pro", "5", "29"],
    ["Team", "25", "99"],
    ["Enterprise", "Unlimited", "Ask"],
  ] as const;

  interface Plan {
    name: string;
    seats: string;
    price: string;
  }
  const priced: Plan[] = plans.map(([name, seats, price]) => ({ name, seats, price }));

  interface Member {
    id: string;
    name: string;
    email: string;
    role: string;
    messages: string;
    seen: string;
  }
  const members: Member[] = [
    {
      id: "812",
      name: "Anna Kowalska",
      email: "anna@example.com",
      role: "Owner",
      messages: "1,204",
      seen: "Today, 9:41",
    },
    {
      id: "813",
      name: "Jan Nowak",
      email: "jan@example.com",
      role: "Editor",
      messages: "87",
      seen: "Yesterday",
    },
    {
      id: "814",
      name: "Ola Zielińska",
      email: "ola@example.com",
      role: "Viewer",
      messages: "15,930",
      seen: "12 December",
    },
  ];
</script>

{#snippet js()}<p>No. The browser opens and closes it.</p>{/snippet}
{#snippet server()}<p>Yes. There is no state to hold, so there is nothing to hydrate.</p>{/snippet}
{#snippet find()}<p>
    Where the browser supports it, a match inside a closed item opens it.
  </p>{/snippet}
{#snippet planName(plan: Plan)}{plan.name}{/snippet}
{#snippet planSeats(plan: Plan)}{plan.seats}{/snippet}
{#snippet planPrice(plan: Plan)}{plan.price}{/snippet}
{#snippet memberSelect(m: Member)}<Checkbox
    name="members"
    value={m.id}
    aria-label={`Select ${m.name}`}
  />{/snippet}
{#snippet memberName(m: Member)}{m.name}{/snippet}
{#snippet memberEmail(m: Member)}<span data-stretch="off">{m.email}</span>{/snippet}
{#snippet memberRole(m: Member)}{m.role}{/snippet}
{#snippet memberMessages(m: Member)}{m.messages}{/snippet}
{#snippet memberSeen(m: Member)}{m.seen}{/snippet}
{#snippet memberActions()}<Button inSize="sm">Edit</Button><Button inSize="sm" inVariant="danger">
    Remove
  </Button>{/snippet}

<test-case name="checkbox">
  <Choice>
    <Checkbox name="terms" id="terms" required />I accept the terms
  </Choice>
</test-case>
<test-case name="radios">
  <Fieldset id="plan-group">
    <legend>Plan</legend>
    <Choice>
      <Radio name="plan" id="plan-free" value="free" checked /> Free
    </Choice>
    <Choice>
      <Radio name="plan" id="plan-pro" value="pro" /> Pro
    </Choice>
    <Choice>
      <Radio name="plan" id="plan-team" value="team" /> Team
    </Choice>
    <Choice>
      <Radio name="plan" value="gov" disabled /> Government
    </Choice>
  </Fieldset>
</test-case>
<test-case name="switch">
  <Choice>
    <Switch name="alerts" id="alerts" value="on" />
    Email alerts
  </Choice>
</test-case>

<test-case name="menu">
  <Menu id="more">
    {#snippet inTrigger()}<Button id="open-menu">Options</Button>{/snippet}
    <MenuLink href="#settings" id="item-settings">Settings</MenuLink>
    <MenuItem id="item-duplicate">Duplicate</MenuItem>
    <MenuItem disabled>Archive</MenuItem>
    <Separator />
    <MenuItem
      action="/popover"
      method="get"
      name="deleted"
      value="812"
      inVariant="danger"
      id="item-delete"
    >
      Delete
    </MenuItem>
  </Menu>
</test-case>
<test-case name="popover">
  <Popover>
    {#snippet inTrigger(attrs)}<button {...attrs} class="in-button" type="button">
        Info
      </button>{/snippet}Hello
  </Popover>
</test-case>

<test-case name="accordion">
  <Accordion>
    <Details name="faq" id="faq-js" open>
      <summary>Does it need JavaScript?</summary>
      <DetailsContent>
        <p>No. The browser opens and closes it.</p>
      </DetailsContent>
    </Details>
  </Accordion>
</test-case>

<test-case name="accordion-items">
  <Accordion
    id="faq"
    inExclusive
    inItems={[
      { id: "faq-js", open: true, summary: "Does it need JavaScript?", content: js },
      { id: "faq-server", summary: "Does it work on the server?", content: server },
      { id: "faq-find", summary: "Can find-in-page see what is closed?", content: find },
    ]}
  />
</test-case>
<test-case name="accordion-made">
  <Accordion
    inExclusive
    inItems={[
      { summary: "A", content: "1" },
      { summary: "B", content: "2" },
    ]}
  />
</test-case>
<test-case name="accordion-plain">
  <Accordion inItems={[{ summary: "A", content: "1", name: "mine", class: "wide" }]} />
</test-case>

<!-- The multi-select fixture's small one, with its options as data. -->
<test-case name="small-data">
  <Select
    inMultiple
    inLabel="Small"
    inSize="sm"
    id="small"
    name="small"
    inOptions={[
      { value: "a", content: "One", selected: true },
      { value: "b", content: "Two", selected: true },
    ]}
  />
</test-case>
<test-case name="menu-sends">
  <MenuItem action="/archive">Archive</MenuItem>
</test-case>

<test-case name="table">
  <TableScroll>
    <Table inVariant="zebra" inSize="sm" id="compact">
      <thead>
        <tr>
          <th scope="col">Plan</th>
          <th scope="col" data-align="end"> Seats </th>
          <th scope="col" data-align="end"> Price </th>
        </tr>
      </thead>
    </Table>
  </TableScroll>
</test-case>

<!-- The header cells as a snippet, and the rows as children. -->
<test-case name="table-head">
  <TableScroll>
    <Table inVariant="zebra" inSize="sm" id="compact">
      {#snippet inHead()}
        <th scope="col">Plan</th>
        <th scope="col" data-align="end">Seats</th>
        <th scope="col" data-align="end">Price</th>
      {/snippet}
      {#each plans as [plan, seats, price] (plan)}
        <tr>
          <th scope="row">{plan}</th>
          <td data-align="end">{seats}</td>
          <td data-align="end">{price}</td>
        </tr>
      {/each}
    </Table>
  </TableScroll>
</test-case>

<!-- The header cells as text. -->
<test-case name="table-text">
  <Table inHead={["Plan", "Seats"]}>
    <tr><td>Free</td><td>1</td></tr>
  </Table>
</test-case>

<test-case name="table-empty">
  <Table inHead={[]} />
</test-case>

<test-case name="labelled">
  <Checkbox name="terms" id="terms" required inLabel="I accept the terms" /><Radio
    name="plan"
    value="gov"
    disabled
    inLabel="Government"
  /><Switch name="alerts" id="alerts" value="on" inLabel="Email alerts" />
</test-case>
<test-case name="bare">
  <Checkbox name="a" />
</test-case>
<test-case name="summary">
  <Details id="alone" inSummary="Shipping details"><p>Sent within two working days.</p></Details>
</test-case>
<test-case name="tooltip-element">
  <Tooltip id="archive-tip">
    {#snippet inTrigger()}<Button id="open-archive">What does archiving do?</Button>{/snippet}An
    archived project is read-only. Nothing in it is deleted, and it can be restored.
  </Tooltip>
</test-case>
<test-case name="tooltip-text">
  <Tooltip id="seats-tip" inTrigger="?" inTriggerLabel="About seats">
    Everyone who can sign in counts as a seat, invited or not.
  </Tooltip>
</test-case>
<test-case name="tooltip-alone">
  <Tooltip>Note</Tooltip>
</test-case>

<!-- The zebra table from data: settings per column, rows of text. -->
<test-case name="table-data">
  <TableScroll>
    <Table
      inVariant="zebra"
      inSize="sm"
      id="compact"
      inHead={[
        { content: "Plan", rowHeader: true },
        { content: "Seats", align: "end" },
        { content: "Price", align: "end" },
      ]}
      inBody={[
        ["Free", "1", "0"],
        ["Pro", "5", "29"],
        ["Team", "25", "99"],
        ["Enterprise", "Unlimited", "Ask"],
      ]}
    />
  </TableScroll>
</test-case>

<!-- The main table's head from settings. -->
<test-case name="table-settings">
  <Table
    id="subscribers"
    data-sticky
    inHead={[
      { content: "Select", hideLabel: true },
      { content: "Name", sort: "ascending", href: "?sort=name&dir=desc", rowHeader: true },
      "Email",
      "Plan",
      { content: "Messages", align: "end" },
      "Status",
    ]}
    inBody={[]}
  />
</test-case>

<!-- A column of actions, and the name of its column on each cell, for cards on a phone. -->
<test-case name="table-actions">
  <Table
    id="members"
    inMobile="cards"
    inBody={members}
    inHead={[
      { content: "Select", hideLabel: true, cell: memberSelect },
      { content: "Name", rowHeader: true, cell: memberName },
      { content: "Email", cell: memberEmail },
      { content: "Role", cell: memberRole },
      { content: "Messages", align: "end", cell: memberMessages },
      { content: "Last seen", cell: memberSeen },
      { content: "Actions", hideLabel: true, actions: true, cell: memberActions },
    ]}
  />
</test-case>

<test-case name="table-cards">
  <Table
    inMobile="cards"
    inHead={[
      { content: "Plan", rowHeader: true },
      "Seats",
      { content: "Do", actions: true, sticky: false, class: "mine" },
    ]}
    inBody={[
      ["Free", { content: "1", "data-label": "People" }, { content: "Open", class: "yours" }],
    ]}
  />
</test-case>

<test-case name="table-no-cards">
  <Table inHead={["Plan", "Seats"]} inBody={[["Free", "1"]]} />
</test-case>

<test-case name="table-row">
  <Table inBody={[{ cells: ["5", { content: "Ask", colspan: 2 }], id: "pro" }]} />
</test-case>

<!-- The zebra table again, with columns that make their own cells. -->
<test-case name="table-columns">
  <TableScroll>
    <Table
      inVariant="zebra"
      inSize="sm"
      id="compact"
      inBody={priced}
      inHead={[
        { content: "Plan", rowHeader: true, cell: planName },
        { content: "Seats", align: "end", cell: planSeats },
        { content: "Price", align: "end", cell: planPrice },
      ]}
    />
  </TableScroll>
</test-case>
