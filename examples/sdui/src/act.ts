// What a screen can ask the server to do. A description names an action; it
// never carries code. The list is fixed, and each action reads what it is
// given through a schema, as any other input from a visitor is read.
import { z } from "astro/zod";
import { ACCOUNTS, become, LIMIT, PLANS, preset, state } from "./state.ts";

/** What an action has to say when it is done. A problem is the visitor's to put right. */
interface Said {
  text: string;
  problem?: boolean;
}

const action = <Input extends z.ZodType>(
  input: Input,
  run: (given: z.output<Input>) => Said | undefined,
) => ({
  run(given: unknown): Said | undefined {
    const read = input.safeParse(given);
    if (read.success) return run(read.data);
    return { text: read.error.issues[0]?.message ?? "That was turned down.", problem: true };
  },
});

const nothing = z.object({});

export const ACTIONS = {
  /** Looks at another of the three accounts. */
  "view.as": action(z.object({ as: z.enum(ACCOUNTS) }), ({ as }) => {
    become(preset(as, state().offer));
    return undefined;
  }),

  "plan.change": action(z.object({ plan: z.enum(PLANS) }), ({ plan }) => {
    state().plan = plan;
    return { text: plan === "pro" ? "You are on Pro." : "You are on Free." };
  }),

  "subscribers.add": action(
    z.object({
      name: z
        .string("Enter a name.")
        .trim()
        .min(1, "Enter a name.")
        .max(60, "A name can be 60 characters long."),
    }),
    ({ name }) => {
      const visit = state();
      if (visit.subscribers.some((s) => s.name.toLowerCase() === name.toLowerCase()))
        return { text: `${name} is already subscribed.`, problem: true };
      if (visit.subscribers.length >= 12)
        return { text: "This example holds twelve subscribers. Remove one first.", problem: true };
      visit.subscribers.push({ id: visit.next++, name, country: "Poland", active: true });
      return { text: `${name} was added.` };
    },
  ),

  "subscribers.remove": action(z.object({ id: z.coerce.number().int() }), ({ id }) => {
    const { subscribers } = state();
    const at = subscribers.findIndex((s) => s.id === id);
    const [gone] = at === -1 ? [] : subscribers.splice(at, 1);
    return gone
      ? { text: `${gone.name} was removed.` }
      : { text: "That subscriber is not on the list.", problem: true };
  }),

  /** Sends the next message to everyone active. Each of them counts for 400 of the plan. */
  "messages.send": action(nothing, () => {
    const visit = state();
    const active = visit.subscribers.filter((s) => s.active).length;
    if (active === 0)
      return { text: "Nobody is active to send to. Add a subscriber first.", problem: true };
    if (visit.sent + active * 400 > LIMIT[visit.plan])
      return { text: "The plan's messages are used up. Upgrade to send more.", problem: true };
    visit.sent += active * 400;
    return { text: `Sent to ${String(active)} ${active === 1 ? "subscriber" : "subscribers"}.` };
  }),

  "sender.confirm": action(nothing, () => {
    state().confirmed = true;
    return { text: "The sender's address is confirmed." };
  }),

  /** Shows the other of the two upgrade offers. */
  "offer.other": action(nothing, () => {
    const visit = state();
    visit.offer = visit.offer === "a" ? "b" : "a";
    return undefined;
  }),
} as const;

export type ActionName = keyof typeof ACTIONS;

export const ACTION_NAMES = Object.keys(ACTIONS) as [ActionName, ...ActionName[]];

/**
 * Runs the action a request names in its address (`?do=plan.change&plan=pro`),
 * with what the address and the form carry. Answers whether there was one.
 */
export function act(url: URL, sent: FormData | undefined): boolean {
  const name = url.searchParams.get("do");
  if (!name) return false;
  const given: Record<string, string> = {};
  for (const [key, value] of url.searchParams) if (key !== "do") given[key] = value;
  for (const [key, value] of sent ?? [])
    if (key !== "json" && typeof value === "string") given[key] = value;
  const said = Object.hasOwn(ACTIONS, name)
    ? ACTIONS[name as ActionName].run(given)
    : { text: `There is no action called "${name}".`, problem: true };
  if (said) state().flash = { text: said.text, problem: said.problem ?? false };
  return true;
}

/** The address that runs an action from a page: the page's own, with the action in it. */
export function address(
  base: string,
  name: ActionName,
  given: Record<string, string | number> = {},
) {
  const query = new URLSearchParams({ do: name });
  for (const [key, value] of Object.entries(given)) query.set(key, String(value));
  return `${base}?${query.toString()}`;
}
