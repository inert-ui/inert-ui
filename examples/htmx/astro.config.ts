// Every page is rendered when it is asked for: htmx is given HTML by a server.
// The server is a Cloudflare Worker, here and where the example is hosted.
import cloudflare from "@astrojs/cloudflare";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "server",
  // No picture is resized and nothing is kept on the server, so the Worker
  // needs nothing from Cloudflare but itself.
  adapter: cloudflare({ imageService: "passthrough" }),
  session: false,
});
