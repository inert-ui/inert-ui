// Every block, with what it is for and a description that uses it. The Blocks
// page prints this list, so it cannot fall behind the blocks there are: a
// block without an entry here does not compile.
import type { Block, BlockOf } from "./screen.ts";

export const EXAMPLES: { [Type in Block["type"]]: { about: string; example: BlockOf<Type> } } = {
  stack: {
    about: "Blocks one under another, under a title if it has one.",
    example: {
      type: "stack",
      title: "This week",
      blocks: [
        { type: "text", content: "Two messages went out." },
        { type: "text", content: "Nobody unsubscribed.", tone: "muted" },
      ],
    },
  },
  columns: {
    about: "Two or three blocks side by side. On a narrow screen they are one under another.",
    example: {
      type: "columns",
      blocks: [
        { type: "text", content: "On the left." },
        { type: "text", content: "On the right." },
      ],
    },
  },
  card: {
    about: "A surface with a title, around other blocks, with one action at its foot.",
    example: {
      type: "card",
      title: "Next message",
      description: "Goes to everyone who is active.",
      action: { label: "Send it", do: "messages.send", variant: "primary" },
    },
  },
  text: {
    about: "A paragraph. It is printed as text: no markup in it is read.",
    example: { type: "text", content: "A <b>tag</b> typed here is shown as it was typed." },
  },
  alert: {
    about: "Something the reader should not miss, in one of four variants, with one action.",
    example: {
      type: "alert",
      variant: "warning",
      title: "17,221 of 20,000 messages sent",
      content: "Pro has 100,000 a month.",
      action: { label: "Upgrade to Pro", do: "plan.change", with: { plan: "pro" } },
    },
  },
  stats: {
    about: "A row of numbers. They are written here, or come from the server by name.",
    example: { type: "stats", source: "numbers" },
  },
  meter: {
    about: "How much of something is used. Written here, or from the server by name.",
    example: { type: "meter", label: "Storage", value: 3, max: 10 },
  },
  table: {
    about:
      "Rows the server has, by name. The description says which columns to show and which button every row gets. The rows are not in it.",
    example: {
      type: "table",
      source: "subscribers",
      columns: ["name", "status"],
      rowActions: [
        { label: "Remove", do: "subscribers.remove", confirm: "Remove this subscriber?" },
      ],
    },
  },
  list: {
    about: "Rows with a title, a line under it and a label at the end.",
    example: {
      type: "list",
      items: [
        { title: "New prices from January", description: "Monday, 9:00", badge: "Scheduled" },
        { title: "Our year in numbers", description: "Friday, 9:00" },
      ],
    },
  },
  form: {
    about: "Fields and a button that sends them to an action.",
    example: {
      type: "form",
      do: "subscribers.add",
      submit: "Add subscriber",
      fields: [{ name: "name", label: "Name", required: true }],
    },
  },
  checklist: {
    about: "Steps, each done or still to do. A step that is to do can have an action.",
    example: {
      type: "checklist",
      title: "Get started",
      items: [
        { label: "Add your first subscriber", done: true },
        {
          label: "Confirm the sender's address",
          done: false,
          action: { label: "Confirm", do: "sender.confirm" },
        },
      ],
    },
  },
  accordion: {
    about: "Questions that open to show their answers.",
    example: {
      type: "accordion",
      items: [
        { title: "Can I change plan later?", content: "Yes, at any time." },
        { title: "Is there a contract?", content: "No. You pay by the month." },
      ],
    },
  },
  empty: {
    about: "What to show where there is nothing yet, and what to do about it.",
    example: {
      type: "empty",
      title: "No messages yet",
      content: "The first one goes to everyone who is active.",
      action: { label: "Send the first", do: "messages.send" },
    },
  },
  timeline: {
    about: "What happened, newest first. Each event has a dot in its tone and can say when.",
    example: {
      type: "timeline",
      items: [
        {
          title: "Message sent",
          content: "New prices from January went out to 3.",
          time: "Today",
          variant: "success",
        },
        { title: "New subscriber", content: "Zofia Nowa, from Poland.", time: "Yesterday" },
      ],
    },
  },
  menu: {
    about: "A button that opens a list of actions. Each runs when it is pressed.",
    example: {
      type: "menu",
      label: "Plan",
      actions: [
        { label: "Change to Pro", do: "plan.change", with: { plan: "pro" } },
        { label: "Change to Free", do: "plan.change", with: { plan: "free" }, variant: "danger" },
      ],
    },
  },
};
