// The server decides what a screen shows. This is where it does: it looks at
// the account and writes the description, block by block, in code. There are
// no conditions inside a description; it is what came out of these.
import { LIMIT, SOURCES, state } from "./state.ts";
import type { Block, Screen } from "./screen.ts";

const upgrade = { label: "Upgrade to Pro", do: "plan.change", with: { plan: "pro" } } as const;

/** The upgrade offer. Two versions are being tried: a visit is shown one of them. */
function offer(): Block {
  const { offer: version, sent } = state();
  const { text } = SOURCES.usage();
  if (version === "b")
    return {
      type: "card",
      title: "Pro",
      description: "100,000 messages a month, a team, and messages sent on a schedule.",
      action: upgrade,
    };
  // Past four fifths of the plan it is a warning. The box is the same either way.
  return {
    type: "alert",
    variant: sent >= LIMIT.free * 0.8 ? "warning" : "info",
    title: `${text} messages sent`,
    content: "Pro has 100,000 a month.",
    action: upgrade,
  };
}

/** The first steps of a new account. A step is done when the account shows it. */
function steps(): Block {
  const { subscribers, sent, confirmed } = state();
  return {
    type: "checklist",
    title: "Get started",
    items: [
      { label: "Add your first subscriber", done: subscribers.length > 0 },
      { label: "Send your first message", done: sent > 0 },
      {
        label: "Confirm the sender's address",
        done: confirmed,
        action: { label: "Confirm", do: "sender.confirm" },
      },
    ],
  };
}

/** The screen of the account the visitor is looking at. */
export function describe(): Screen {
  const { as, plan, subscribers } = state();
  const active = subscribers.filter((s) => s.active).length;
  const blocks: Block[] = [];

  if (as === "new") blocks.push(steps());
  if (plan === "free") blocks.push(offer());

  blocks.push({
    type: "columns",
    blocks: [
      { type: "stats", source: "numbers" },
      { type: "meter", source: "usage" },
    ],
  });

  blocks.push({
    type: "card",
    title: "Subscribers",
    description: "Everyone who gets your messages.",
    blocks: [
      {
        type: "table",
        source: "subscribers",
        columns: ["name", "country", "status"],
        rowActions: [
          {
            label: "Remove",
            do: "subscribers.remove",
            confirm: "Remove this subscriber?",
            variant: "danger",
          },
        ],
        empty: "Nobody is subscribed yet.",
      },
      {
        type: "form",
        do: "subscribers.add",
        submit: "Add subscriber",
        fields: [{ name: "name", label: "Name", required: true }],
      },
    ],
  });

  blocks.push({
    type: "card",
    title: "Next message",
    description: "Goes to everyone who is active.",
    action: {
      label: `Send to ${String(active)} ${active === 1 ? "subscriber" : "subscribers"}`,
      do: "messages.send",
      variant: "primary",
    },
  });

  // Only Pro has a team and a schedule, so only its screen has the blocks.
  if (plan === "pro")
    blocks.push({
      type: "columns",
      blocks: [
        { type: "card", title: "Team", blocks: [{ type: "list", source: "team" }] },
        { type: "card", title: "Scheduled", blocks: [{ type: "list", source: "scheduled" }] },
      ],
    });

  // What the account did lately. The server reads it off the account, so an action changes it.
  blocks.push({
    type: "card",
    title: "Activity",
    blocks: [{ type: "timeline", source: "activity" }],
  });

  blocks.push({
    type: "accordion",
    exclusive: true,
    items: [
      {
        title: "Who decides what this screen shows?",
        content:
          "The server. It looks at the account and writes a list of blocks. This page prints one component for each block.",
      },
      {
        title: "What happens when I press a button?",
        content:
          "The button names an action. The server runs it, writes the screen again, and htmx puts the changes in place.",
      },
    ],
  });

  if (plan === "pro")
    blocks.push({
      type: "menu",
      label: "Plan",
      actions: [
        {
          label: "Go back to Free",
          do: "plan.change",
          with: { plan: "free" },
          variant: "danger",
        },
      ],
    });

  return { blocks };
}

/** The data a description names, filled in: what a client that draws its own screen would need. */
export function data(screen: Screen): Record<string, unknown> {
  const named = new Set<keyof typeof SOURCES>();
  const walk = (blocks: Block[]): void => {
    for (const block of blocks) {
      if ("source" in block && block.source) named.add(block.source);
      if ("blocks" in block && block.blocks) walk(block.blocks);
    }
  };
  walk(screen.blocks);
  return Object.fromEntries([...named].map((name) => [name, SOURCES[name]()]));
}
