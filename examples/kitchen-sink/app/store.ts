// The data. It lives in memory, so it starts again when the server does.
// A real app would have a database here; nothing else in the example changes.

export type Plan = "free" | "pro" | "team";

export interface Subscriber {
  id: string;
  name: string;
  email: string;
  plan: Plan;
  messages: number;
  active: boolean;
  /** The day they joined, as YYYY-MM-DD. */
  joined: string;
}

const seed = (): Subscriber[] => [
  {
    id: "812",
    name: "Anna Kowalska",
    email: "anna@example.com",
    plan: "pro",
    messages: 1204,
    active: true,
    joined: "2024-03-12",
  },
  {
    id: "813",
    name: "Jan Nowak",
    email: "jan@example.com",
    plan: "free",
    messages: 87,
    active: true,
    joined: "2025-09-30",
  },
  {
    id: "814",
    name: "Ola Zielińska",
    email: "ola@example.com",
    plan: "team",
    messages: 15930,
    active: false,
    joined: "2023-01-04",
  },
];

// On globalThis, so that every part of the server reads the same list.
const store = globalThis as { subscribers?: Subscriber[] };

export const all = (): Subscriber[] => (store.subscribers ??= seed());

export function add(subscriber: Omit<Subscriber, "id" | "messages" | "active" | "joined">): void {
  const id = String(Math.max(0, ...all().map((s) => Number(s.id))) + 1);
  const joined = new Date().toISOString().slice(0, 10);
  all().push({ ...subscriber, id, messages: 0, active: true, joined });
}

export function remove(ids: readonly string[]): void {
  store.subscribers = all().filter((subscriber) => !ids.includes(subscriber.id));
}

export function reset(): void {
  store.subscribers = seed();
}

export const PLANS: Record<Plan, string> = { free: "Free", pro: "Pro", team: "Team" };

/** What each plan gives, for the card shown on its name. */
export const PLAN_NOTES: Record<Plan, string> = {
  free: "Up to 500 messages a month.",
  pro: "Unlimited messages, for one sender.",
  team: "Unlimited messages, for up to 25 senders.",
};
export const isPlan = (value: unknown): value is Plan =>
  typeof value === "string" && value in PLANS;
