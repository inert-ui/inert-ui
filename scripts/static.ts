// Serves a folder of built files, the way any static host would.
//   node scripts/static.ts <folder> <port>
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const [folder = ".", port = "4173"] = process.argv.slice(2);
const root = path.resolve(folder);

http
  .createServer((request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    const wanted = path.join(root, path.normalize(decodeURIComponent(pathname)));
    // `/about` is about/index.html or about.html, as static hosts have it.
    const file = [wanted, path.join(wanted, "index.html"), `${wanted}.html`].find((candidate) =>
      fs.statSync(candidate, { throwIfNoEntry: false })?.isFile(),
    );
    if (!file || !file.startsWith(root + path.sep)) {
      response.writeHead(404, { "content-type": "text/plain" }).end("Not found");
      return;
    }
    response
      .writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" })
      .end(fs.readFileSync(file));
  })
  .listen(Number(port), "127.0.0.1", () => {
    console.log(`${path.relative(process.cwd(), root) || "."} at http://127.0.0.1:${port}`);
  });
