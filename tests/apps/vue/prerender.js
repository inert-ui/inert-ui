// Renders the app on the server and writes the result into the built page,
// which is what a server would send before the browser runs anything.
import fs from "node:fs";
import { render } from "./dist/server/entry-server.js";

const file = new URL("./dist/client/index.html", import.meta.url);
fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("<!--app-->", await render()));
