// Every screen is rendered when it is asked for: the server decides what it
// shows. The server is a Cloudflare Worker, here and where the example is hosted.
import cloudflare from "@astrojs/cloudflare";
import { defineConfig } from "astro/config";

export default defineConfig({
  // Where the example is hosted. A page names itself by it, for a search engine.
  site: "https://sdui.inertui.dev",
  output: "server",
  // No picture is resized and nothing is kept on the server, so the Worker
  // needs nothing from Cloudflare but itself.
  adapter: cloudflare({ imageService: "passthrough" }),
  session: false,
});
