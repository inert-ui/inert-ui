<!-- v-model, as the server prints it: the value, the tick or the choice it holds. -->
<script setup lang="ts">
import { ref } from "vue";
import {
  Checkbox,
  Dialog,
  Input,
  Option,
  Radio,
  Segment,
  Segmented,
  Select,
  Slider,
  Switch,
  Tab,
  TabPanel,
  Tabs,
  Textarea,
} from "../../../generated/vue/index.ts";

const name = ref("Anna");
const bio = ref("Hello");
const volume = ref(40);
const agreed = ref(true);
const alerts = ref(false);
const plan = ref("pro");
const tags = ref(["css", "js"]);
const tab = ref("password");
const period = ref("year");
const open = ref(false);
</script>

<template>
  <test-case name="input">
    <Input v-model="name" name="name" />
  </test-case>
  <test-case name="textarea">
    <Textarea v-model="bio" name="bio" />
  </test-case>
  <test-case name="slider">
    <Slider v-model="volume" name="volume" />
  </test-case>
  <test-case name="checkbox">
    <Checkbox v-model="agreed" name="agreed" />
    <Switch v-model="alerts" name="alerts" />
  </test-case>
  <test-case name="radio">
    <Radio v-model="plan" name="plan" value="free" />
    <Radio v-model="plan" name="plan" value="pro" />
  </test-case>
  <test-case name="select">
    <Select v-model="plan" name="plan">
      <Option value="free">Free</Option>
      <Option value="pro">Pro</Option>
      <option value="team">Team</option>
    </Select>
  </test-case>
  <test-case name="select-plain">
    <Select v-model="plan" name="plan">
      <option value="free">Free</option>
      <option value="pro">Pro</option>
    </Select>
  </test-case>
  <test-case name="select-data">
    <Select v-model="plan" name="plan" :inOptions="['free', 'pro']" />
  </test-case>
  <test-case name="multi">
    <Select v-model="tags" name="tags" inMultiple inLabel="Tags" id="tags">
      <Option value="css">CSS</Option>
      <Option value="html" selected>HTML</Option>
      <Option value="js">JavaScript</Option>
    </Select>
  </test-case>
  <test-case name="tabs">
    <Tabs v-model="tab">
      <Tab name="settings" value="account" checked inLabel="Account" />
      <TabPanel>One</TabPanel>
      <template v-for="extra in ['password']" :key="extra">
        <Tab name="settings" :value="extra" inLabel="Password" />
        <TabPanel>Two</TabPanel>
      </template>
    </Tabs>
  </test-case>
  <test-case name="segmented">
    <Segmented v-model="period" aria-label="Billing period">
      <Segment name="period" value="month" inLabel="Monthly" />
      <Segment name="period" value="year" inLabel="Yearly" />
    </Segmented>
  </test-case>
  <test-case name="dialog">
    <Dialog v-model:inOpen="open" id="modelled">Hello</Dialog>
  </test-case>
</template>
