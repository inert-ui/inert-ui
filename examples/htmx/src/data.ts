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

// A visit: the state the functions above work on, from the visitor's cookie
// and back into it.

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
        name: text(80),
        country: z.enum(COUNTRIES),
        city: text(40),
        active: z.boolean(),
      }),
    )
    .max(30),
  nextSubscriber: count,
  from: z.object({ name: text(80), replyTo: text(120) }),
  messages: z.array(z.object({ id: count, subject: text(120), recipients: count })).max(40),
  nextMessage: count,
  job: z.object({ subject: text(120), recipients: count, startedAt: count }).optional(),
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
