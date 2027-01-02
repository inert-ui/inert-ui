<!-- Each <test-case> is rendered and compared with the markup in html/breadcrumb.html. -->
<script setup lang="ts">
import { h } from "vue";
import { Breadcrumb } from "../../../generated/vue/index.ts";

const strong = () => h("strong", "Here");
</script>

<template>
  <test-case name="trail">
    <Breadcrumb
      id="trail"
      :inItems="[
        { content: 'Home', href: '/' },
        { content: 'Components', href: '/components' },
        'Breadcrumb',
      ]"
    />
  </test-case>
  <test-case name="linked">
    <Breadcrumb
      id="linked"
      :inItems="[
        { content: 'Home', href: '/' },
        { content: 'Settings', href: '/settings' },
      ]"
    />
  </test-case>
  <test-case name="collapsed">
    <Breadcrumb
      id="docs"
      :inItems="[
        { content: 'Home', href: '/' },
        {
          collapsed: [
            { content: 'Docs', href: '/docs' },
            { content: 'Guides', href: '/docs/guides' },
          ],
        },
        { content: 'Components', href: '/docs/guides/components' },
        'Breadcrumb',
      ]"
    />
  </test-case>
  <test-case name="made">
    <Breadcrumb
      :inItems="[{ collapsed: [{ content: 'A', href: '/a' }], 'aria-label': 'Earlier pages' }, 'B']"
    />
  </test-case>
  <test-case name="attributes">
    <Breadcrumb
      aria-label="You are here"
      class="wide"
      :inItems="[
        { content: 'Home', href: '/', id: 'home' },
        { content: strong, id: 'here' },
      ]"
    />
  </test-case>
  <test-case name="children">
    <Breadcrumb>
      <li><a href="/">Home</a></li>
    </Breadcrumb>
  </test-case>
</template>
