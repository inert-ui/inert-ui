<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script setup lang="ts">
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
} from "../../../generated/vue/index.ts";
</script>

<template>
  <test-case name="grid">
    <Grid inCols="4" inMin="none" inGap="sm" inAlign="center" id="grid-fixed">
      <Badge>One</Badge>
      <Badge>Two</Badge>
      <Badge>Three</Badge>
      <Badge>Four</Badge>
    </Grid>
  </test-case>
  <test-case name="grid-count">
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
  </test-case>
  <test-case name="ambient">
    <Ambient class="lit" id="ambient-color" style="--in-ambient-color: #18587a">
      <h3>Tide Tapes</h3>
      <p>Field recordings from cold harbours, cut to cassette.</p>
    </Ambient>
  </test-case>
  <test-case name="ambient-to">
    <Ambient class="lit" inShape="spot" inTo="top-start" id="to-top-start">
      <p>To the top, at the start</p>
    </Ambient>
  </test-case>
  <test-case name="halo">
    <Halo id="halo-button">
      <Button inVariant="primary">Upgrade</Button>
    </Halo>
  </test-case>
  <test-case name="stat">
    <Stat id="stat" inLabel="Subscribers" inValue="12,480">
      <p><StatChange inTrend="up" id="stat-up">4.2%</StatChange> since last month</p>
    </Stat>
  </test-case>
  <test-case name="stat-icon">
    <Stat id="stat-icon-top" inLabel="Subscribers" inValue="12,480">
      <StatIcon inVariant="outline" inPosition="top">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z"></path>
        </svg>
      </StatIcon>
    </Stat>
  </test-case>
  <test-case name="timeline-item">
    <TimelineItem inVariant="success" id="event-sent" inTitle="Campaign sent" inTime="Today, 09:00">
      <p>1,204 subscribers got it.</p>
    </TimelineItem>
  </test-case>
  <test-case name="steps">
    <Steps id="steps">
      <Step id="step-account" inTitle="Account" />
      <Step aria-current="step" id="step-plan" inTitle="Plan" />
      <Step id="step-payment" inTitle="Payment" />
    </Steps>
  </test-case>
  <test-case name="chat-bubble">
    <ChatBubble id="bubble-theirs" inAuthor="Anna" inTime="10:42">
      <p>Did the digest go out?</p>
    </ChatBubble>
  </test-case>
  <test-case name="navbar">
    <Navbar id="navbar">
      <a href="#navbar" id="nav-brand">Acme</a>
      <NavbarMenu id="nav-menu" aria-label="Main">
        <template #inTrigger><NavbarToggle id="nav-toggle" /></template>
        <a href="#navbar" aria-current="page" id="nav-overview">Overview</a>
        <a href="#navbar" id="nav-subscribers">Subscribers</a>
        <a href="#navbar">Campaigns</a>
        <a href="#navbar" id="nav-settings">Settings</a>
      </NavbarMenu>
      <search>
        <Icon inName="search" />
        <Input type="search" name="q" placeholder="Search" aria-label="Search" id="nav-search" />
      </search>
      <Button inSize="sm" id="nav-action">Sign out</Button>
    </Navbar>
  </test-case>
  <test-case name="sidebar-group">
    <SidebarGroup id="side-audience" inLabel="Audience">
      <a href="#sidebar" aria-current="page" id="side-subscribers">
        <Icon inName="group" />Subscribers<Badge id="side-count">1,204</Badge>
      </a>
      <a href="#sidebar" id="side-segments"><Icon inName="filter_list" />Segments</a>
    </SidebarGroup>
  </test-case>
  <test-case name="carousel">
    <Carousel aria-label="Plans" id="carousel">
      <Card id="slide-1"><p>Starter: 1,000 messages a month.</p></Card>
      <Card id="slide-2"><p>Pro: 20,000 messages a month.</p></Card>
      <Card id="slide-3"><p>Scale: as many as you send.</p></Card>
    </Carousel>
  </test-case>
  <test-case name="otp">
    <OtpField name="code" required aria-label="Verification code" id="code" />
  </test-case>
  <test-case name="otp-four">
    <OtpField :maxlength="4" name="pin" value="48" aria-label="PIN" id="pin" />
  </test-case>
  <test-case name="rating">
    <Rating value="4" name="score" aria-label="Score" id="score" />
  </test-case>
  <test-case name="number-field">
    <NumberField id="seats-field" inDecrease="One seat fewer" inIncrease="One seat more">
      <Input type="number" name="seats" value="2" min="1" max="10" aria-label="Seats" />
    </NumberField>
  </test-case>
</template>
