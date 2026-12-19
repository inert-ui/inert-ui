// What a visitor's account looks like. It is kept in a cookie of their own:
// this is an example, not a database, and its server keeps nothing between
// two requests. The functions here read and change the state of the visit
// they are called in, so nothing else in the app knows about cookies.
import { AsyncLocalStorage } from "node:async_hooks";
import { z } from "astro/zod";

export const ACCOUNTS = ["new", "free", "pro"] as const;
export type Account = (typeof ACCOUNTS)[number];

export const PLANS = ["free", "pro"] as const;
export type Plan = (typeof PLANS)[number];

/** How many messages a plan sends in a month. */
export const LIMIT = { free: 20_000, pro: 100_000 } as const satisfies Record<Plan, number>;

const text = (most: number) => z.string().max(most);
const count = z.number().int().nonnegative();

/**
 * What the cookie holds. The cookie comes from the visitor, so it is read as
 * any other input is: through a schema, with a limit on everything.
 */
const State = z.object({
  /** Which of the three accounts the visitor is looking at. */
  as: z.enum(ACCOUNTS),
  plan: z.enum(PLANS),
  /** Messages sent this month. */
  sent: count,
  subscribers: z
    .array(z.object({ id: count, name: text(60), country: text(40), active: z.boolean() }))
    .max(12),
  next: count,
  /** Whether the sender's address was confirmed: a step of a new account. */
  confirmed: z.boolean(),
  /** Which of two upgrade offers this visit is shown: an experiment. */
  offer: z.enum(["a", "b"]),
  /** What the last action has to say. It is shown once. */
  flash: z.object({ text: text(160), problem: z.boolean() }).optional(),
});

export type State = z.infer<typeof State>;
export type Subscriber = State["subscribers"][number];

const PEOPLE: Subscriber[] = [
  { id: 1, name: "Anna Kowalska", country: "Poland", active: true },
  { id: 2, name: "Jan Nowak", country: "Poland", active: true },
  { id: 3, name: "Lucía Ortega", country: "Spain", active: true },
  { id: 4, name: "Haruto Sato", country: "Japan", active: false },
];

/** An account as it is on a first look. */
export function preset(as: Account, offer: State["offer"] = "a"): State {
  const empty = as === "new";
  return structuredClone({
    as,
    plan: as === "pro" ? "pro" : "free",
    sent: empty ? 0 : 15_400,
    subscribers: empty ? [] : PEOPLE,
    next: PEOPLE.length + 1,
    confirmed: !empty,
    offer,
  });
}

/** A first visit: the Free account, and one of the two offers by chance. */
const fresh = (): State => preset("free", Math.random() < 0.5 ? "a" : "b");

const visits = new AsyncLocalStorage<State>();
/** Outside a request there is one state: a script that calls these functions by itself. */
const alone = preset("free");

/** The state of the visit this is called in. */
export const state = (): State => visits.getStore() ?? alone;

/** Puts another state in place of the visit's own, such as another account. */
export function become(next: State): void {
  const now = state();
  delete now.flash;
  Object.assign(now, next);
}

export const reset = (): void => {
  become(fresh());
};

/** What the last action had to say, once. */
export function heard(): State["flash"] {
  const now = state();
  const { flash } = now;
  delete now.flash;
  return flash;
}

const COOKIE = "screen";
const DAY = 60 * 60 * 24;

const pack = (json: string): string =>
  btoa(String.fromCharCode(...new TextEncoder().encode(json)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

const unpack = (packed: string): string =>
  new TextDecoder().decode(
    Uint8Array.from(atob(packed.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0)),
  );

/** The state a cookie holds, or a fresh one when there is no cookie or it cannot be read. */
function read(cookie: string | undefined): State {
  if (!cookie) return fresh();
  try {
    return State.parse(JSON.parse(unpack(cookie)));
  } catch {
    return fresh();
  }
}

/**
 * Answers a request with this visitor's state: read from their cookie before
 * the page runs, and written back if the page changed it. The whole page is
 * rendered before the answer leaves, so every part of it reads the same state.
 */
export async function visit(
  request: Request,
  cookie: string | undefined,
  next: () => Promise<Response>,
): Promise<Response> {
  const visitor = read(cookie);
  // A first visit is written down too, so the offer it was given by chance stays.
  const before = cookie ? JSON.stringify(visitor) : "";
  return visits.run(visitor, async () => {
    const answer = await next();
    const body = await answer.arrayBuffer();
    const response = new Response(body.byteLength ? body : null, answer);
    const after = JSON.stringify(visitor);
    if (after !== before) {
      const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
      response.headers.append(
        "set-cookie",
        `${COOKIE}=${pack(after)}; Path=/; Max-Age=${String(DAY)}; HttpOnly; SameSite=Lax${secure}`,
      );
    }
    return response;
  });
}

// What the screen shows, by name. A block names one of these and the server
// fills it in: the layout of a screen and its data are two things.

const number = new Intl.NumberFormat("en");

/** Every string is ready to print: the server formats, the screen shows. */
export const SOURCES = {
  numbers: () => {
    const { subscribers, sent } = state();
    return [
      { label: "Subscribers", value: number.format(subscribers.length) },
      { label: "Active", value: number.format(subscribers.filter((s) => s.active).length) },
      { label: "Sent this month", value: number.format(sent) },
    ];
  },
  usage: () => {
    const { sent, plan } = state();
    return {
      label: "Messages this month",
      value: sent,
      max: LIMIT[plan],
      text: `${number.format(sent)} of ${number.format(LIMIT[plan])}`,
    };
  },
  subscribers: () =>
    state().subscribers.map((s) => ({
      id: s.id,
      name: s.name,
      country: s.country,
      status: s.active ? "Active" : "Paused",
    })),
  team: () => [
    { title: "Vera Lind", description: "Owner", badge: "You" },
    { title: "Tomás Reyes", description: "Writes the messages" },
    { title: "Mina Okafor", description: "Reads the numbers" },
  ],
  /** What the account did lately, newest first: read off the account, so it follows what the visitor does. */
  activity: () => {
    const { subscribers, sent, plan, confirmed } = state();
    const newest = subscribers.at(-1);
    const paused = subscribers.filter((s) => !s.active);
    return [
      ...(sent > 0
        ? [
            {
              title: "Messages sent",
              content: `${number.format(sent)} this month.`,
              time: "Today",
              variant: "success" as const,
            },
          ]
        : []),
      ...(newest
        ? [
            {
              title: "New subscriber",
              content: `${newest.name}, from ${newest.country}.`,
              time: "Yesterday",
            },
          ]
        : []),
      ...(paused.length > 0
        ? [
            {
              title: paused.length === 1 ? "A subscriber is paused" : "Subscribers are paused",
              content: paused.map((s) => s.name).join(", "),
              time: "This week",
              variant: "warning" as const,
            },
          ]
        : []),
      confirmed
        ? { title: "Sender confirmed", time: "This month", variant: "accent" as const }
        : {
            title: "Sender not confirmed",
            content: "Messages go out once the address is confirmed.",
            time: "This month",
            variant: "danger" as const,
          },
      { title: plan === "pro" ? "On the Pro plan" : "On the Free plan", time: "This month" },
    ];
  },
  scheduled: () => [
    { title: "New prices from January", description: "Monday, 9:00", badge: "Scheduled" },
    { title: "Our year in numbers", description: "Friday, 9:00", badge: "Draft" },
  ],
} as const;

export type Source = keyof typeof SOURCES;
