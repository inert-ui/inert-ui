// Run by build.test.ts with plain Node, from the root of the repository, to
// load the built Vue components the way a server-rendered app does when it
// leaves its dependencies outside the bundle. It prints what a Dialog renders.
import { Button, Dialog } from "inert-ui/vue";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

const app = createSSRApp({
  render: () =>
    h(
      Dialog,
      { id: "d" },
      {
        inTrigger: () => [h(Button, null, () => "Open")],
        default: () => [
          h("h2", "Title"),
          h("form", { method: "dialog" }, [h(Button, null, () => "Close")]),
        ],
      },
    ),
});
console.log(await renderToString(app));
