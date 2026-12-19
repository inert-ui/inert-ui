// Every form in the app, as a schema. The schema is the one place that says
// what a form sends and what is wrong with it: the page that answers the form
// gets typed values or a message for each field, and never reads a field by hand.
import { z } from "astro/zod";
import { cities, COUNTRIES, MOST, taken } from "./data.ts";

/** What a field says when it holds more than it may. */
const tooLong = (most: number) => `Use ${String(most)} letters or fewer.`;

/** A name nobody else has. `except` is the subscriber being renamed. */
export const name = (except?: number) =>
  z
    .string()
    .trim()
    .min(1, "Enter a name.")
    .max(MOST.name, tooLong(MOST.name))
    .refine((value) => !taken(value, except), {
      error: (issue) => `${String(issue.input)} is already subscribed.`,
    });

export const Subscriber = z
  .object({ name: name(), country: z.enum(COUNTRIES, "Choose a country."), city: z.string() })
  .refine((s) => cities(s.country).includes(s.city), {
    path: ["city"],
    error: "Choose a city in that country.",
  });

export const Rename = (id: number) => z.object({ name: name(id) });

/** Checkboxes that share a name: none sends nothing, one sends a value, several send a list. */
const many = <T extends z.ZodType>(item: T) =>
  z.preprocess((sent) => (sent === undefined ? [] : [sent].flat()), z.array(item));

export const Bulk = z.object({
  ids: many(z.coerce.number()),
  active: z.enum(["true", "false"]).transform((value) => value === "true"),
});

export const Sender = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter who the messages are from.")
    .max(MOST.name, tooLong(MOST.name)),
  replyTo: z.email("Enter an email address.").max(MOST.replyTo, tooLong(MOST.replyTo)),
});

export const Message = z.object({
  subject: z.string().trim().min(1, "Enter a subject.").max(MOST.subject, tooLong(MOST.subject)),
});

/** A form that was turned down: what was typed in each field, and one message for each field that failed. */
export interface Rejected<S extends z.ZodType> {
  ok: false;
  sent: Partial<Record<keyof z.output<S>, string>>;
  errors: Partial<Record<keyof z.output<S>, string>>;
}

/** A form, read: its values as the schema types them, or why it was turned down. */
export type Read<S extends z.ZodType> = { ok: true; values: z.output<S> } | Rejected<S>;

/**
 * Reads the form a POST carries. Any other request carries none.
 * A field sent several times, such as ticked checkboxes, is a list.
 */
export async function read<S extends z.ZodType<object>>(
  request: Request,
  schema: S,
): Promise<Read<S> | undefined> {
  if (request.method !== "POST") return undefined;
  const data = await request.formData();
  const sent: Record<string, unknown> = {};
  for (const field of new Set(data.keys())) {
    const values = data.getAll(field);
    sent[field] = values.length > 1 ? values : values[0];
  }
  const result = schema.safeParse(sent);
  if (result.success) return { ok: true, values: result.data };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) errors[String(issue.path[0])] ??= issue.message;
  return { ok: false, sent: sent as Rejected<S>["sent"], errors: errors as Rejected<S>["errors"] };
}

/** What is wrong with one value, or nothing. For a field checked by itself. */
export const check = (schema: z.ZodType, value: unknown): string | undefined =>
  schema.safeParse(value).error?.issues[0]?.message;
