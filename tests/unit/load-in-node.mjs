// Run by build.test.ts with plain Node, from the root of the repository, to
// load the built React components the way a server-rendered app does when it
// leaves its dependencies outside the bundle. It prints what a Dialog renders.
import { Button, Dialog } from "inert-ui/react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const trigger = createElement(Button, null, "Open");
console.log(renderToStaticMarkup(createElement(Dialog, { inTrigger: trigger }, "Hi")));
