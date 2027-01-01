// A .vue file, as the type checker sees it from a test: a component. Its
// template is checked by vue-tsc in the Vue app under tests/apps.
declare module "*.vue" {
  import type { Component } from "vue";
  const component: Component;
  export default component;
}
