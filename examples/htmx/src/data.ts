// Everything lives in memory: this is an example, not a database. It starts
// again when the server does.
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

const subscribers: Subscriber[] = [
  { id: 1, name: "Anna Kowalska", country: "Poland", city: "Wrocław", active: true },
  { id: 2, name: "Jan Nowak", country: "Poland", city: "Kraków", active: true },
  { id: 3, name: "Lucía Ortega", country: "Spain", city: "Valencia", active: true },
  { id: 4, name: "Haruto Sato", country: "Japan", city: "Osaka", active: true },
];
let nextSubscriber = subscribers.length + 1;

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function find(q = "", country = ""): Subscriber[] {
  const needle = q.trim().toLowerCase();
  return subscribers.filter(
    (s) => s.name.toLowerCase().includes(needle) && (!country || s.country === country),
  );
}

export const get = (id: number): Subscriber | undefined => subscribers.find((s) => s.id === id);

/** Whether someone else already has this name. */
export const taken = (name: string, except?: number): boolean =>
  subscribers.some((s) => s.id !== except && same(s.name, name));

export function add(person: Pick<Subscriber, "name" | "country" | "city">): Subscriber {
  const subscriber = { id: nextSubscriber++, active: true, ...person };
  subscribers.push(subscriber);
  return subscriber;
}

export function rename(id: number, name: string): void {
  const subscriber = get(id);
  if (subscriber) subscriber.name = name;
}

export function remove(id: number): void {
  const at = subscribers.findIndex((s) => s.id === id);
  if (at !== -1) subscribers.splice(at, 1);
}

/** Pauses or resumes each of them. Answers how many changed. */
export function setActive(ids: number[], active: boolean): number {
  const changed = subscribers.filter((s) => ids.includes(s.id) && s.active !== active);
  for (const subscriber of changed) subscriber.active = active;
  return changed.length;
}

// Who the messages are from.

export interface Sender {
  name: string;
  replyTo: string;
}

let from: Sender = { name: "Acme Letters", replyTo: "hello@example.com" };

export const sender = (): Sender => from;

export function setSender(next: Sender): void {
  from = next;
}

// Messages. Sending one takes a moment, so that there is progress to show.

export interface Message {
  id: number;
  subject: string;
  recipients: number;
}

const messages: Message[] = [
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
let nextMessage = messages.length + 1;

const PER_PAGE = 5;

/** One page of the messages, newest first. A page that does not exist is the nearest one that does. */
export function history(page: number): { rows: Message[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(messages.length / PER_PAGE));
  const at = Math.min(Math.max(1, Math.trunc(page) || 1), pages);
  const newest = messages.toReversed();
  return { rows: newest.slice((at - 1) * PER_PAGE, at * PER_PAGE), page: at, pages };
}

/** How long a message takes to go out, whoever it goes to. */
const SENDING_TAKES = 1800;

interface Job {
  subject: string;
  recipients: number;
  startedAt: number;
}

let job: Job | undefined;

/** Starts sending to everyone who is active. One message goes out at a time. */
export function send(subject: string): void {
  job ??= {
    subject,
    recipients: subscribers.filter((s) => s.active).length,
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
  if (!job) return undefined;
  const part = Math.min(1, (Date.now() - job.startedAt) / SENDING_TAKES);
  return part < 1
    ? { subject: job.subject, sent: Math.floor(job.recipients * part), recipients: job.recipients }
    : undefined;
}

/** The message that has just gone out. It is filed in the history and reported once. */
export function delivered(): Message | undefined {
  if (!job || sending()) return undefined;
  const message = { id: nextMessage++, subject: job.subject, recipients: job.recipients };
  messages.push(message);
  job = undefined;
  return message;
}

// The numbers at the top of the list.

export const numbers = (): { subscribers: number; active: number; messages: number } => ({
  subscribers: subscribers.length,
  active: subscribers.filter((s) => s.active).length,
  messages: messages.length,
});
