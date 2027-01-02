/// <reference types="vite/client" />

// What a .vue file is to a tool that cannot read one, such as the linter.
// Vue's own checker reads the file itself and does not use this.
declare module "*.vue" {
  import type { Component } from "vue";
  const component: Component;
  export default component;
}
