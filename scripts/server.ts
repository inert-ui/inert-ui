// A small static server for the fixtures. No dependencies.
//   GET /           list of fixtures
//   GET /<name>     html/<name>.html in the page shell
//                   ?css=…     adds a consumer stylesheet after the library's
//                   ?reverse   links every library file separately, last first
//   GET /tokens     every token with its value
//   GET /css/*      the source stylesheets
//   GET /dist/*     the built stylesheets
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { cssDir, distDir, themesDir } from "./paths.ts";
import { type CssMode, fixtures, fixturePage, page } from "./page.ts";

function tokensPage(mode: CssMode): string {
  const css = fs.readFileSync(path.join(cssDir, "tokens.css"), "utf8");
  const block = css.slice(css.indexOf(":root {"), css.indexOf("@media"));
  const rows: string[] = [];
  let group = "";
  for (const line of block.split("\n")) {
    const heading = line.match(/\/\*\s*(.+?)\s*\*\//);
    if (heading?.[1]) {
      group = heading[1];
      continue;
    }
    const decl = line.match(/^\s*(--in-[\w-]+):\s*(.+);\s*$/);
    const name = decl?.[1];
    const value = decl?.[2];
    if (!name || !value) continue;
    const sample =
      group === "Colour"
        ? `<span style="display:inline-block;inline-size:3rem;block-size:1.5rem;border:1px solid var(--in-border);background:var(${name})"></span>`
        : "";
    rows.push(
      `<tr><td>${group}</td><td><code>${name}</code></td><td><code>${value.replace(/</g, "&lt;")}</code></td><td>${sample}</td></tr>`,
    );
  }
  const table = `<section><h2>${rows.length} system tokens</h2>
<table style="border-collapse:collapse;font-size:.8125rem">
<thead><tr><th align="left">Group</th><th align="left">Token</th><th align="left">Value</th><th align="left">Sample</th></tr></thead>
<tbody>${rows.join("\n")}</tbody></table></section>
<style>td,th{padding:.25rem .75rem .25rem 0;border-block-end:1px solid var(--in-border);vertical-align:middle}</style>`;
  return page("tokens", table, { nav: [...fixtures(), "tokens"], mode });
}

export function createServer(mode: CssMode = "source"): http.Server {
  const statics: [prefix: string, dir: string][] = [
    ["/css/", cssDir],
    ["/dist/", distDir],
    ["/themes/", themesDir],
  ];
  return http.createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const send = (status: number, type: string, body: string | Buffer) => {
      res.writeHead(status, {
        "content-type": type,
        "cache-control": "no-store",
      });
      res.end(body);
    };
    const html = (body: string) => send(200, "text/html; charset=utf-8", body);

    for (const [prefix, dir] of statics) {
      if (!url.pathname.startsWith(prefix)) continue;
      const file = path.join(dir, path.normalize(url.pathname.slice(prefix.length)));
      const inside = file.startsWith(dir + path.sep);
      if (!inside || !file.endsWith(".css") || !fs.existsSync(file)) {
        return send(404, "text/plain", "Not found");
      }
      return send(200, "text/css; charset=utf-8", fs.readFileSync(file));
    }

    const nav = [...fixtures(), "tokens"];
    if (url.pathname === "/") {
      const list = nav.map((n) => `<li><a href="/${n}">${n}</a></li>`).join("");
      return html(
        page("index", `<section><h2>Fixtures</h2><ul>${list}</ul></section>`, {
          nav,
          mode,
        }),
      );
    }
    if (url.pathname === "/tokens") return html(tokensPage(mode));

    const fixture = fixturePage(url.pathname.slice(1), {
      mode,
      css: url.searchParams.get("css") ?? "",
      reverse: url.searchParams.has("reverse"),
      debug: url.searchParams.has("debug"),
      theme: url.searchParams.get("theme") ?? "",
    });
    if (fixture) return html(fixture);
    send(404, "text/plain", "Not found");
  });
}

export function listen(
  port = 0,
  mode: CssMode = "source",
): Promise<{ server: http.Server; url: string }> {
  return new Promise((resolve) => {
    const server = createServer(mode);
    server.listen(port, "127.0.0.1", () => {
      const { port: actual } = server.address() as AddressInfo;
      resolve({ server, url: `http://127.0.0.1:${actual}` });
    });
  });
}
