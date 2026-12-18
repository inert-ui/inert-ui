"use server";

// Server actions. Each is the `action` of a plain form, so each works before
// any script loads, and none of them needs a client component.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { add, all, isPlan, remove, reset } from "./store";

/** A text field's value. A file, or nothing at all, counts as empty. */
function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function addSubscriber(form: FormData): Promise<void> {
  const name = text(form, "name");
  const email = text(form, "email").toLowerCase();
  const plan = form.get("plan");

  // The browser checks that the fields are filled in and that the email looks
  // like one. Whether it is already on the list, only the server knows.
  const taken = all().some((subscriber) => subscriber.email === email);
  if (!name || !email || !isPlan(plan) || taken) {
    // Back to the page, with what was typed and the reason. No client state.
    const back = new URLSearchParams({
      "add-error": taken ? "taken" : "missing",
      "add-name": name,
      "add-email": email,
      "add-plan": isPlan(plan) ? plan : "free",
    });
    redirect(`/?${back.toString()}`);
  }

  add({ name, email, plan });
  revalidatePath("/");
  redirect(`/?added=${encodeURIComponent(name)}`);
}

export async function removeSelected(form: FormData): Promise<void> {
  const ids = form.getAll("ids").filter((id) => typeof id === "string");
  remove(ids);
  revalidatePath("/");
  redirect(`/?removed=${ids.length}`);
}

/** The button of one row: a form of its own, with the row's id in it. */
export async function removeOne(form: FormData): Promise<void> {
  remove([text(form, "id")]);
  revalidatePath("/");
  redirect("/?removed=1");
}

export async function removeEveryone(): Promise<void> {
  const count = all().length;
  remove(all().map((subscriber) => subscriber.id));
  revalidatePath("/");
  redirect(`/?removed=${count}`);
}

export async function startAgain(): Promise<void> {
  reset();
  revalidatePath("/");
  redirect("/");
}
