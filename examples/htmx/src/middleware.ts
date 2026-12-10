// Every request is a visit: the pages work on the visitor's own state (data.ts).
import type { MiddlewareHandler } from "astro";
import { visit } from "./data.ts";

export const onRequest: MiddlewareHandler = (context, next) =>
  visit(context.request, context.cookies.get("letters")?.value, next);
