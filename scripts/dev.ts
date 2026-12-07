// Serves the fixtures for review. Reads the source stylesheets on every request,
// so there is nothing to rebuild: edit a file and reload.
// INERT_CSS=dist or INERT_CSS=min serves the built bundle instead (run the build first).
import { cssMode } from "./page.ts";
import { listen } from "./server.ts";

const mode = cssMode(process.env.INERT_CSS, "source");
const { url } = await listen(Number(process.env.PORT) || 4173, mode);
console.log(`inert-ui fixtures (${mode} css): ${url}`);
