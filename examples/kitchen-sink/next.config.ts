import type { NextConfig } from "next";

// Nothing here mentions inert-ui. One import in a Server Component is all it takes.
const config: NextConfig = {
  // Next.js writes an AGENTS.md into the app on `next dev`. The repository has its own.
  agentRules: false,
};

export default config;
