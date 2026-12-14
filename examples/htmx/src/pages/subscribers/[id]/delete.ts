import type { APIRoute } from "astro";
import { remove } from "../../../data.ts";
import { tell, viaHtmx } from "../../../hx.ts";

// The ConfirmDialog's form posts here. htmx takes the row out of the page
// itself, so it is told only that the list changed; a plain form is sent back
// to the list.
export const POST: APIRoute = ({ params, request, redirect }) => {
  remove(Number(params.id));
  if (!viaHtmx(request)) return redirect("/subscribers", 303);
  const answer = new Response("");
  tell(answer, { trigger: "subscribers-changed" });
  return answer;
};
