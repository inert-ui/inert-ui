// The description of the account's screen, as JSON: what a client that draws
// its own screen would be sent. The Home page answers the same when it is
// asked for JSON.
import type { APIRoute } from "astro";
import { data, describe } from "../describe.ts";

export const GET: APIRoute = () => {
  const screen = describe();
  return new Response(JSON.stringify({ ...screen, data: data(screen) }, null, 2), {
    headers: { "content-type": "application/json; charset=utf-8" },
  });
};
