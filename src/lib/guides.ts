// Keep the directory and link previews independent of the full guide text.
// The published chapter URLs are also used by bookmarks and links in the paper.
export const guides = [
  {
    slug: "", title: "Choose what to delegate to AI", group: "Setup",
    description: "Compare five levels of AI assistance and decide which decisions your team should keep.",
    shortcut: "What agents can do", anchor: "maturity",
  },
  {
    slug: "foundation", title: "Set up a repository for AI agents", group: "Setup",
    description: "Give agents the instructions, project context and permissions they need for their first task.",
    shortcut: "Setup checklist", anchor: "setup",
  },
  {
    slug: "stage-contract", title: "Write a task an agent can follow", group: "Development",
    description: "Define what starts the task, what the agent needs and how a reviewer will check the result.",
    shortcut: "Worked example", anchor: "example",
  },
  {
    slug: "prove", title: "Check an agent’s work", group: "Development",
    description: "Compare a test result with what the agent predicted. Then decide whether to retry or ask for help.",
    shortcut: "How to test a prediction", anchor: "validate",
  },
  {
    slug: "lifecycle", title: "Follow a change from ticket to release", group: "Delivery",
    description: "Trace one change through development, review and release. See what evidence to keep at each step.",
    shortcut: "Checks before release", anchor: "gates",
  },
  {
    slug: "controls", title: "Set rules for merges and releases", group: "Delivery",
    description: "Decide which actions an AI agent can take on its own and which need a person’s approval.",
    shortcut: "Approval rules", anchor: "approvals",
  },
  {
    slug: "measurement", title: "Measure AI’s impact on delivery", group: "Delivery",
    description: "Compare delivery time, rework and production failures before expanding an AI pilot.",
    shortcut: "Pilot checklist", anchor: "readiness",
  },
] as const;

export type MethodSlug = typeof guides[number]["slug"];
export const methodPath = (slug: MethodSlug) => slug ? `/method/${slug}` : "/method";
export const guideBySlug = (slug: MethodSlug) => guides.find(guide => guide.slug === slug)!;
