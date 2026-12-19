// A screen, described. The server writes a description as plain data: a list
// of blocks, each with a `type`. This file is the whole vocabulary: one schema
// for each block, the limits of a description, and what is wrong with one
// that does not fit. A block's component is in src/blocks.
//
// A description can come from a visitor (the playground), so it is read as any
// other input: only these blocks, no key that is not listed, a limit on every
// string and every list. No block takes HTML, a link or code.
import { z } from "astro/zod";
import { ACTION_NAMES } from "./act.ts";

const words = (most: number) => z.string().min(1).max(most);

/** A button that asks the server to do something. `do` is a name from the fixed list. */
const Action = z.strictObject({
  label: words(40),
  do: z.enum(ACTION_NAMES),
  /** What goes with it, such as `{ "plan": "pro" }`. */
  with: z.record(z.string().max(20), z.union([z.string().max(60), z.number()])).optional(),
  /** A question to ask first. The button then opens a dialog that asks it. */
  confirm: words(120).optional(),
  variant: z.enum(["primary", "secondary", "danger"]).optional(),
});
export type Action = z.infer<typeof Action>;

const Row = z.strictObject({
  title: words(80),
  description: words(120).optional(),
  badge: words(20).optional(),
});

const LEAVES = {
  text: z.strictObject({
    type: z.literal("text"),
    content: words(600),
    tone: z.enum(["muted"]).optional(),
  }),
  alert: z.strictObject({
    type: z.literal("alert"),
    variant: z.enum(["info", "success", "warning", "danger"]).optional(),
    title: words(80),
    content: words(300).optional(),
    action: Action.optional(),
  }),
  stats: z.strictObject({
    type: z.literal("stats"),
    /** The numbers come from the server, by name, */
    source: z.literal("numbers").optional(),
    /** or are written here. */
    items: z
      .array(z.strictObject({ label: words(40), value: words(20) }))
      .min(1)
      .max(4)
      .optional(),
  }),
  meter: z.strictObject({
    type: z.literal("meter"),
    source: z.literal("usage").optional(),
    label: words(60).optional(),
    value: z.number().nonnegative().optional(),
    max: z.number().positive().optional(),
  }),
  table: z.strictObject({
    type: z.literal("table"),
    source: z.literal("subscribers"),
    columns: z
      .array(z.enum(["name", "country", "status"]))
      .min(1)
      .max(3),
    /** A button on every row. The row's `id` goes with it. */
    rowActions: z.array(Action).max(2).optional(),
    /** What to say when there are no rows. */
    empty: words(80).optional(),
  }),
  list: z.strictObject({
    type: z.literal("list"),
    source: z.enum(["team", "scheduled"]).optional(),
    items: z.array(Row).min(1).max(8).optional(),
  }),
  form: z.strictObject({
    type: z.literal("form"),
    do: z.enum(ACTION_NAMES),
    submit: words(40),
    fields: z
      .array(
        z.strictObject({
          name: z.string().regex(/^[a-z]{1,20}$/, "must be one to twenty small letters"),
          label: words(40),
          kind: z.enum(["text", "email", "select"]).optional(),
          options: z.array(words(40)).min(1).max(8).optional(),
          required: z.boolean().optional(),
          hint: words(120).optional(),
        }),
      )
      .min(1)
      .max(4),
  }),
  checklist: z.strictObject({
    type: z.literal("checklist"),
    title: words(80),
    items: z
      .array(z.strictObject({ label: words(80), done: z.boolean(), action: Action.optional() }))
      .min(1)
      .max(6),
  }),
  accordion: z.strictObject({
    type: z.literal("accordion"),
    items: z
      .array(z.strictObject({ title: words(120), content: words(600) }))
      .min(1)
      .max(8),
    exclusive: z.boolean().optional(),
  }),
  empty: z.strictObject({
    type: z.literal("empty"),
    title: words(80),
    content: words(300).optional(),
    action: Action.optional(),
  }),
  timeline: z.strictObject({
    type: z.literal("timeline"),
    /** What happened comes from the server, by name, */
    source: z.literal("activity").optional(),
    /** or is written here, newest first. */
    items: z
      .array(
        z.strictObject({
          title: words(80),
          content: words(200).optional(),
          time: words(30).optional(),
          variant: z.enum(["accent", "success", "warning", "danger"]).optional(),
        }),
      )
      .min(1)
      .max(8)
      .optional(),
  }),
  menu: z.strictObject({
    type: z.literal("menu"),
    label: words(40),
    actions: z.array(Action).min(1).max(5),
  }),
} as const;

type Leaf = { [Name in keyof typeof LEAVES]: z.infer<(typeof LEAVES)[Name]> }[keyof typeof LEAVES];

// The three blocks that hold other blocks. Their types are written out, as a
// type that holds itself has to be.
export interface Stack {
  type: "stack";
  title?: string | undefined;
  blocks: Block[];
}
export interface Columns {
  type: "columns";
  blocks: Block[];
}
export interface Card {
  type: "card";
  title: string;
  description?: string | undefined;
  blocks?: Block[] | undefined;
  action?: Action | undefined;
}

export type Block = Leaf | Stack | Columns | Card;
export type BlockOf<Type extends Block["type"]> = Extract<Block, { type: Type }>;

const Block: z.ZodType<Block> = z.lazy(() =>
  z.discriminatedUnion("type", [
    LEAVES.text,
    LEAVES.alert,
    LEAVES.stats,
    LEAVES.meter,
    LEAVES.table,
    LEAVES.list,
    LEAVES.form,
    LEAVES.checklist,
    LEAVES.accordion,
    LEAVES.empty,
    LEAVES.timeline,
    LEAVES.menu,
    z.strictObject({
      type: z.literal("stack"),
      title: words(80).optional(),
      blocks: z.array(Block).min(1).max(12),
    }),
    z.strictObject({ type: z.literal("columns"), blocks: z.array(Block).min(2).max(3) }),
    z.strictObject({
      type: z.literal("card"),
      title: words(80),
      description: words(200).optional(),
      blocks: z.array(Block).min(1).max(6).optional(),
      action: Action.optional(),
    }),
  ]),
);

const Screen = z.strictObject({ blocks: z.array(Block).min(1).max(20) });
export interface Screen {
  blocks: Block[];
}

/** Every block there is, in the order the Blocks page lists them. */
export const TYPES = [
  "stack",
  "columns",
  "card",
  "text",
  "alert",
  "stats",
  "meter",
  "table",
  "list",
  "form",
  "checklist",
  "accordion",
  "empty",
  "timeline",
  "menu",
] as const satisfies readonly Block["type"][];

/** The limits of a description that a visitor writes. */
export const LIMITS = { characters: 4000, blocks: 60, depth: 6 } as const;

// What is wrong with a description, said so that it can be put right: where
// it is, and what would do instead.

const where = (path: PropertyKey[]): string =>
  path.reduce<string>(
    (text, key) =>
      typeof key === "number"
        ? `${text}[${String(key)}]`
        : `${text}${text ? "." : ""}${String(key)}`,
    "",
  ) || "The description";

/** How many letters have to change to turn one word into another. */
function apart(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        (row[j] ?? 0) + 1,
        (next[j - 1] ?? 0) + 1,
        (row[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    row = next;
  }
  return row[b.length] ?? 0;
}

const nearest = (word: string, among: readonly string[]): string | undefined =>
  among.map((name) => ({ name, far: apart(word, name) })).sort((a, b) => a.far - b.far)[0]?.name;

const quoted = (names: readonly unknown[]): string =>
  names.map((name) => JSON.stringify(name)).join(", ");

function say(issue: z.core.$ZodIssue): string {
  const at = where(issue.path);
  if (issue.code === "unrecognized_keys")
    return `${at}: ${quoted(issue.keys)} is not something this takes. Remove it, or check its spelling.`;
  if (issue.code === "invalid_value") return `${at}: must be one of ${quoted(issue.values)}.`;
  if (issue.code === "invalid_type" && issue.input === undefined)
    return `${at} is missing. It takes ${issue.expected === "array" ? "a list" : `a ${issue.expected}`}.`;
  return `${at}: ${issue.message}.`.replace(/\.\.$/, ".");
}

/** Walks what was parsed, before the schemas see it: block names, how many, how deep. */
function shape(input: unknown): string[] {
  const problems: string[] = [];
  let blocks = 0;
  let deepest = 0;
  const walk = (list: unknown, path: PropertyKey[], depth: number): void => {
    if (!Array.isArray(list)) return;
    deepest = Math.max(deepest, depth);
    list.forEach((block: unknown, index) => {
      blocks++;
      if (typeof block !== "object" || block === null) return;
      const { type, blocks: inside } = block as { type?: unknown; blocks?: unknown };
      const here = [...path, index];
      if (typeof type === "string" && !TYPES.includes(type as Block["type"]))
        problems.push(
          `${where([...here, "type"])}: there is no block called ${JSON.stringify(type)}. Did you mean ${JSON.stringify(nearest(type, TYPES))}?`,
        );
      else if (typeof type !== "string")
        problems.push(`${where([...here, "type"])} is missing. It is one of ${quoted(TYPES)}.`);
      walk(inside, [...here, "blocks"], depth + 1);
    });
  };
  if (typeof input === "object" && input !== null)
    walk((input as { blocks?: unknown }).blocks, ["blocks"], 1);
  if (blocks > LIMITS.blocks)
    problems.push(`There are ${String(blocks)} blocks. A screen takes ${String(LIMITS.blocks)}.`);
  if (deepest > LIMITS.depth)
    problems.push(`Blocks are ${String(deepest)} deep. They can be ${String(LIMITS.depth)} deep.`);
  return problems;
}

/** A description, read: the screen, or what is wrong with it. */
export type Read = { ok: true; screen: Screen } | { ok: false; problems: string[] };

/** Reads a description written as JSON. */
export function read(json: string): Read {
  if (json.length > LIMITS.characters)
    return {
      ok: false,
      problems: [
        `The description is ${String(json.length)} characters long. It can be ${String(LIMITS.characters)}.`,
      ],
    };
  let input: unknown;
  try {
    input = JSON.parse(json);
  } catch (error) {
    return {
      ok: false,
      problems: [
        `This is not JSON yet: ${error instanceof Error ? error.message : "it does not parse"}.`,
      ],
    };
  }
  const first = shape(input);
  if (first.length > 0) return { ok: false, problems: first.slice(0, 3) };
  const result = Screen.safeParse(input);
  if (result.success) return { ok: true, screen: result.data };
  return { ok: false, problems: result.error.issues.slice(0, 3).map(say) };
}
