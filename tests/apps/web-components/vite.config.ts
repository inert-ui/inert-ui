// Two pages, one for each way a web component meets inert-ui: on a page that
// loads the library's stylesheet, and on a page that knows nothing of it.
import { defineConfig } from "vite";

export default defineConfig({
  build: { rolldownOptions: { input: ["index.html", "alone.html"] } },
});
