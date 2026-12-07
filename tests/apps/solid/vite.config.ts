// Solid 2 as its own guide sets it up: the plugin's start mode, rendered on
// the server and hydrated. Nothing here mentions inert-ui: the plugin finds
// the `solid` export condition and compiles the library with the app.
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [solid({ start: { nodeServer: true }, ssr: true })],
});
