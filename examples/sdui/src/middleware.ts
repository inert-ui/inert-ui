// Every request is a visit: the pages work on the visitor's own state (state.ts).
import type { MiddlewareHandler } from "astro";
import { visit } from "./state.ts";

// The pages a search engine may list. Every other address is the answer to a form.
const LISTED = new Set(["/", "/playground", "/blocks"]);

// A visitor can write a description, and a description is printed. Nothing in
// one can run: every string is printed as text. This is the second lock: only
// this site's own script runs, and a form only posts back to this site.
const POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "form-action 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join("; ");

export const onRequest: MiddlewareHandler = async (context, next) => {
  const answer = await visit(context.request, context.cookies.get("screen")?.value, next);
  if (!LISTED.has(context.url.pathname)) answer.headers.set("x-robots-tag", "noindex");
  answer.headers.set("content-security-policy", POLICY);
  return answer;
};
