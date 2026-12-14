// Every request is a visit: the pages work on the visitor's own state (data.ts).
import type { MiddlewareHandler } from "astro";
import { visit } from "./data.ts";

// The pages a search engine may list. Every other address is a part of one, a
// form of its own or an answer to a form.
const LISTED = new Set(["/", "/subscribers", "/messages"]);

export const onRequest: MiddlewareHandler = async (context, next) => {
  const answer = await visit(context.request, context.cookies.get("letters")?.value, next);
  if (!LISTED.has(context.url.pathname)) answer.headers.set("x-robots-tag", "noindex");
  return answer;
};
