// Every request is a visit: the pages work on the visitor's own state (data.ts).
import { defineMiddleware } from "astro:middleware";
import { visit } from "./data.ts";

export const onRequest = defineMiddleware((context, next) =>
  visit(context.request, context.cookies.get("letters")?.value, next),
);
