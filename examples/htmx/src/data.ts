// Everything a visitor changes is kept in a cookie of their own: this is an
// example, not a database, and its server keeps nothing between two requests.
// Each visitor has the list to themselves, and it starts again when the cookie
// goes. The functions below read and change the state of the visit they are
// called in, so the pages that use them know nothing of cookies.
import { AsyncLocalStorage } from "node:async_hooks";
import { z } from "astro/zod";

export const CITIES = {
  Poland: ["Wrocław", "Kraków", "Gdańsk"],
  Spain: ["Madrid", "Valencia", "Seville"],
  Japan: ["Tokyo", "Osaka", "Sapporo"],
} as const satisfies Record<string, readonly string[]>;

export type Country = keyof typeof CITIES;

export const COUNTRIES = Object.keys(CITIES) as [Country, ...Country[]];

/** The cities of a country, or none for a name that is not one. */
export const cities = (country: string): readonly string[] =>
  country in CITIES ? CITIES[country as Country] : [];

// Subscribers.

export interface Subscriber {
  id: number;
  name: string;
  country: Country;
  city: string;
  /** Whether they are sent messages. Paused subscribers stay on the list. */
  active: boolean;
}

const SUBSCRIBERS: Subscriber[] = [
  { id: 1, name: "Anna Kowalska", country: "Poland", city: "Wrocław", active: true },
  { id: 2, name: "Jan Nowak", country: "Poland", city: "Kraków", active: true },
  { id: 3, name: "Lucía Ortega", country: "Spain", city: "Valencia", active: true },
  { id: 4, name: "Haruto Sato", country: "Japan", city: "Osaka", active: true },
  // As long as a name may be, with a word no line can hold: the table, the
  // dialogs and the toasts are shown to keep it in its place.
  {
    id: 5,
    name: "Maximiliana Wolfeschlegelsteinhausenbergerdorff-Konstantynopolitańczykowianeczka",
    country: "Poland",
    city: "Kraków",
    active: true,
  },
];

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function find(q = "", country = ""): Subscriber[] {
  const needle = q.trim().toLowerCase();
  return state().subscribers.filter(
    (s) => s.name.toLowerCase().includes(needle) && (!country || s.country === country),
  );
}

export const get = (id: number): Subscriber | undefined =>
  state().subscribers.find((s) => s.id === id);

/** Whether someone else already has this name. */
export const taken = (name: string, except?: number): boolean =>
  state().subscribers.some((s) => s.id !== except && same(s.name, name));

export function add(person: Pick<Subscriber, "name" | "country" | "city">): Subscriber {
  const visit = state();
  const subscriber = { id: visit.nextSubscriber++, active: true, ...person };
  visit.subscribers.push(subscriber);
  return subscriber;
}

export function rename(id: number, name: string): void {
  const subscriber = get(id);
  if (subscriber) subscriber.name = name;
}

export function remove(id: number): void {
  const { subscribers } = state();
  const at = subscribers.findIndex((s) => s.id === id);
  if (at !== -1) subscribers.splice(at, 1);
}

/** Pauses or resumes each of them. Answers how many changed. */
export function setActive(ids: number[], active: boolean): number {
  const changed = state().subscribers.filter((s) => ids.includes(s.id) && s.active !== active);
  for (const subscriber of changed) subscriber.active = active;
  return changed.length;
}

// Who the messages are from.

export interface Sender {
  name: string;
  replyTo: string;
}

const SENDER: Sender = { name: "Acme Letters", replyTo: "hello@example.com" };

export const sender = (): Sender => state().from;

export function setSender(next: Sender): void {
  state().from = next;
}

// Messages. Sending one takes a moment, so that there is progress to show.

export interface Message {
  id: number;
  subject: string;
  recipients: number;
}

const MESSAGES: Message[] = [
  "Welcome to Acme Letters",
  "What we shipped in spring",
  "A new way to pay",
  "Your summer reading list",
  "Three things we got wrong",
  "Meet the team in Wrocław",
  "The autumn sale starts today",
  "How we count your messages",
  "A quieter inbox",
  "Our year in numbers",
  "Thank you for a good year",
  "New prices from January",
].map((subject, index) => ({ id: index + 1, subject, recipients: 4 }));

const PER_PAGE = 5;

/** One page of the messages, newest first. A page that does not exist is the nearest one that does. */
export function history(page: number): { rows: Message[]; page: number; pages: number } {
  const { messages } = state();
  const pages = Math.max(1, Math.ceil(messages.length / PER_PAGE));
  const at = Math.min(Math.max(1, Math.trunc(page) || 1), pages);
  const newest = messages.toReversed();
  return { rows: newest.slice((at - 1) * PER_PAGE, at * PER_PAGE), page: at, pages };
}

/** How long a message takes to go out, whoever it goes to. */
const SENDING_TAKES = 1800;

/** Starts sending to everyone who is active. One message goes out at a time. */
export function send(subject: string): void {
  const visit = state();
  visit.job ??= {
    subject,
    recipients: visit.subscribers.filter((s) => s.active).length,
    startedAt: Date.now(),
  };
}

export interface Sending {
  subject: string;
  /** How many it has reached so far. */
  sent: number;
  recipients: number;
}

/** The message going out now, if one is. */
export function sending(): Sending | undefined {
  const { job } = state();
  if (!job) return undefined;
  const part = Math.min(1, (Date.now() - job.startedAt) / SENDING_TAKES);
  return part < 1
    ? { subject: job.subject, sent: Math.floor(job.recipients * part), recipients: job.recipients }
    : undefined;
}

/** The message that has just gone out. It is filed in the history and reported once. */
export function delivered(): Message | undefined {
  const visit = state();
  const { job } = visit;
  if (!job || sending()) return undefined;
  const message = { id: visit.nextMessage++, subject: job.subject, recipients: job.recipients };
  visit.messages.push(message);
  delete visit.job;
  return message;
}

// The numbers at the top of the list.

export function numbers(): { subscribers: number; active: number; messages: number } {
  const { subscribers, messages } = state();
  return {
    subscribers: subscribers.length,
    active: subscribers.filter((s) => s.active).length,
    messages: messages.length,
  };
}

// The Overview page. Everything on it is worked out from the list and the
// history, so nothing more is kept in the cookie.

export const PERIODS = { "7": "7 days", "30": "30 days", "90": "90 days" } as const;

export type Period = keyof typeof PERIODS;

export const isPeriod = (value: string): value is Period => value in PERIODS;

/** How many of the latest messages fall in a period, and how they were read: made up, and always the same. */
const IN_PERIOD = {
  "7": { messages: 3, opened: 0.52, clicked: 0.14, before: 0.47 },
  "30": { messages: 8, opened: 0.48, clicked: 0.11, before: 0.5 },
  "90": { messages: 40, opened: 0.45, clicked: 0.09, before: 0.44 },
} as const satisfies Record<Period, object>;

/** What a plan allows in a month. */
export const PLAN = { name: "Free", allowance: 100 } as const;

export interface Overview {
  sent: number;
  delivered: number;
  /** A share, 0 to 1. */
  opened: number;
  /** In points of a percent against the period before: 5 is "five points up". */
  openedChange: number;
  clicked: number;
  active: number;
}

export function overview(period: Period): Overview {
  const { subscribers, messages } = state();
  const facts = IN_PERIOD[period];
  const latest = messages.slice(-facts.messages);
  return {
    sent: latest.length,
    delivered: latest.reduce((sum, message) => sum + message.recipients, 0),
    opened: facts.opened,
    openedChange: Math.round((facts.opened - facts.before) * 100),
    clicked: facts.clicked,
    active: subscribers.filter((s) => s.active).length,
  };
}

/** How much of the month's allowance is used: every delivery of the last eight messages. */
export function usage(): { used: number; allowance: number } {
  const used = state()
    .messages.slice(-IN_PERIOD["30"].messages)
    .reduce((sum, message) => sum + message.recipients, 0);
  return { used: Math.min(used, PLAN.allowance), allowance: PLAN.allowance };
}

/** The latest messages, newest first. */
export const latest = (most: number): Message[] => state().messages.toReversed().slice(0, most);

/** How many subscribers each country has, the largest first. Countries with nobody are left out. */
export function byCountry(): { country: Country; count: number; active: number }[] {
  const { subscribers } = state();
  return COUNTRIES.map((country) => {
    const there = subscribers.filter((s) => s.country === country);
    return { country, count: there.length, active: there.filter((s) => s.active).length };
  })
    .filter((row) => row.count > 0)
    .toSorted((a, b) => b.count - a.count);
}

export interface Happening {
  title: string;
  text: string;
  when: string;
  variant?: "accent" | "success" | "warning";
}

/** What happened lately, newest first: read off the state, so it follows what the visitor does. */
export function activity(): Happening[] {
  const { subscribers, messages, job, from } = state();
  const paused = subscribers.filter((s) => !s.active);
  const newest = subscribers.at(-1);
  const sentLately = messages.toReversed().slice(0, 2);
  const whens = ["Today", "Yesterday", "3 days ago", "Last week", "2 weeks ago"];
  const rows: Omit<Happening, "when">[] = [
    ...(job
      ? [{ title: "Sending now", text: `“${job.subject}”`, variant: "accent" as const }]
      : []),
    ...sentLately.map((message) => ({
      title: "Message sent",
      text: `“${message.subject}” went out to ${String(message.recipients)}.`,
      variant: "success" as const,
    })),
    ...(newest ? [{ title: "New subscriber", text: `${newest.name}, from ${newest.city}.` }] : []),
    ...(paused.length > 0
      ? [
          {
            title: paused.length === 1 ? "A subscriber is paused" : "Subscribers are paused",
            text: paused.map((s) => s.name).join(", "),
            variant: "warning" as const,
          },
        ]
      : []),
    { title: "Sender set", text: `${from.name}, replies to ${from.replyTo}.` },
  ];
  return rows.slice(0, whens.length).map((row, index) => ({ ...row, when: whens[index] ?? "" }));
}

/** The first letters of a name, for a picture that has none. */
export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

/** What a subscriber did lately, newest first: made up from the messages, and always the same. */
export function story(person: Subscriber): Happening[] {
  const [last, before] = state().messages.toReversed();
  const rows: Happening[] = [];
  if (!person.active)
    rows.push({
      title: "Paused",
      text: "Gets no messages for now.",
      when: "Today",
      variant: "warning",
    });
  if (last)
    rows.push({
      title: "Opened",
      text: `“${last.subject}”`,
      when: "Yesterday",
      variant: "success",
    });
  if (before && person.id % 2 === 1)
    rows.push({
      title: "Clicked a link",
      text: `“${before.subject}”`,
      when: "Last week",
      variant: "accent",
    });
  rows.push({
    title: "Subscribed",
    text: `From ${person.city}, ${person.country}.`,
    when: "This year",
  });
  return rows;
}

// A visit: the state the functions above work on, from the visitor's cookie
// and back into it.

/** The most letters each text may have. A form says so before the cookie would refuse it. */
export const MOST = { name: 80, city: 40, replyTo: 120, subject: 120 } as const;

const text = (most: number) => z.string().max(most);
const count = z.number().int().nonnegative();

/**
 * What the cookie holds. The cookie comes from the visitor, so it is read as
 * any other input is: through a schema, with a limit on everything.
 */
const State = z.object({
  subscribers: z
    .array(
      z.object({
        id: count,
        name: text(MOST.name),
        country: z.enum(COUNTRIES),
        city: text(MOST.city),
        active: z.boolean(),
      }),
    )
    .max(30),
  nextSubscriber: count,
  from: z.object({ name: text(MOST.name), replyTo: text(MOST.replyTo) }),
  messages: z
    .array(z.object({ id: count, subject: text(MOST.subject), recipients: count }))
    .max(40),
  nextMessage: count,
  job: z.object({ subject: text(MOST.subject), recipients: count, startedAt: count }).optional(),
});

type State = z.infer<typeof State>;

const fresh = (): State =>
  structuredClone({
    subscribers: SUBSCRIBERS,
    nextSubscriber: SUBSCRIBERS.length + 1,
    from: SENDER,
    messages: MESSAGES,
    nextMessage: MESSAGES.length + 1,
  });

const visits = new AsyncLocalStorage<State>();
/** Outside a request there is one state: a script that calls these functions by itself. */
const alone = fresh();
const state = (): State => visits.getStore() ?? alone;

/** Puts the visitor's data back as it was on a first visit. */
export function reset(): void {
  const now = state();
  delete now.job;
  Object.assign(now, fresh());
}

const COOKIE = "letters";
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
  const before = JSON.stringify(visitor);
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
