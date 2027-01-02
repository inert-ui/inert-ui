<!-- Each <test-case> is rendered and compared with the markup in html/. -->
<script setup lang="ts">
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
} from "../../../generated/vue/index.ts";
</script>

<template>
  <test-case name="tab">
    <Tab name="settings" id="tab-password" value="password" inLabel="Password" />
    <TabPanel id="panel-password">
      <p>Change it here. You stay signed in on this device.</p>
    </TabPanel>
  </test-case>
  <test-case name="tab-checked">
    <Tab name="settings" id="tab-account" value="account" checked inLabel="Account" />
  </test-case>
  <test-case name="tab-alone">
    <Tab name="t" value="a" />
  </test-case>
  <test-case name="tabs">
    <Tabs id="tabs" class="mine" />
  </test-case>
  <test-case name="segmented">
    <Segmented aria-label="Billing period" inSize="sm" id="period">
      <Segment name="period" value="month" checked inLabel="Monthly" />
      <Segment name="period" value="year" inLabel="Yearly" />
      <Segment name="period" value="life" disabled inLabel="Lifetime" />
    </Segmented>
  </test-case>
  <test-case name="toggle">
    <Toggle name="pin" id="toggle-pin" value="on" inLabel="Pin" />
  </test-case>
  <test-case name="toggle-small">
    <Toggle name="small" inSize="sm" inLabel="Small" />
  </test-case>
  <test-case name="button-group">
    <ButtonGroup aria-label="Page" id="button-group">
      <Button id="group-first">Previous</Button>
      <Button>Today</Button>
      <Button id="group-last">Next</Button>
    </ButtonGroup>
  </test-case>
  <test-case name="input-group">
    <InputGroup id="input-group-unit">
      <Input name="weight" inputmode="decimal" aria-label="Weight" value="68" />
      <InputGroupText>kg</InputGroupText>
    </InputGroup>
  </test-case>
  <test-case name="toast">
    <Toast inVariant="success" id="toast-success" inTitle="Campaign sent">
      <p>1,204 subscribers will get it in the next few minutes.</p>
    </Toast>
  </test-case>
  <test-case name="toast-auto">
    <Toast inDismiss="auto" id="toast-auto" inTitle="Copied" />
  </test-case>
  <test-case name="toaster">
    <Toaster inSide="top" />
  </test-case>
  <test-case name="meter">
    <Meter
      :min="0"
      :max="100"
      :low="25"
      :high="75"
      :optimum="10"
      :value="12"
      aria-label="Storage used"
      id="meter"
    />
  </test-case>
  <test-case name="alert-info">
    <Alert inVariant="info" id="alert-info" inTitle="Scheduled for Friday">
      <p>You can still edit it until then.</p>
    </Alert>
  </test-case>
  <test-case name="scroll-area">
    <ScrollArea id="scroll-short">
      <p>Short enough to need no scrolling.</p>
    </ScrollArea>
  </test-case>
</template>
