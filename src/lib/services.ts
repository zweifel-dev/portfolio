import { Boxes, GraduationCap, Workflow, type LucideIcon } from "lucide-react";
import { guideBySlug, type MethodSlug } from "./guides";

export interface Service {
  slug: "software-architecture" | "ai-sdlc" | "ai-training";
  path: string;
  icon: LucideIcon;
  name: string;
  shortName: string;
  offer: string;
  summary: string;
  audience: string;
  planLabel: string;
  steps: [string, string][];
  deliverables: [string, string][];
  measures: string[];
  cta: { label: string; topic: "engagement" | "training" };
  detailLabel: string;
  guideHeading: string;
  guides: MethodSlug[];
}

export const services: Service[] = [
  {
    slug: "software-architecture",
    path: "/services/software-architecture",
    icon: Boxes,
    name: "Software design and architecture",
    shortName: "Software design",
    offer: "Software development",
    summary: "We design and build a first release your team can test with customers.",
    audience: "Founders & product teams",
    planLabel: "Build plan",
    steps: [
      ["Scope", "Define the first release and its constraints."],
      ["Build", "Try the first version with the people who’ll use it."],
      ["Scale", "Check performance and hand over the code."],
    ],
    deliverables: [
      ["Architecture review", "A map of dependencies, risks and trade-offs. Decision records your team can revisit."],
      ["Working release", "Small, reviewed changes with automated tests and a deployment pipeline."],
      ["Scaling plan", "Load targets, service boundaries and cloud costs, ordered by risk."],
      ["Handover", "Repository guidance, runbooks and a walkthrough with your engineers."],
    ],
    measures: ["Time to production", "Failure and recovery rates", "Load capacity", "Onboarding time"],
    cta: { label: "Contact us", topic: "engagement" },
    detailLabel: "What we build",
    guideHeading: "Guides for planning and releasing software",
    guides: ["stage-contract", "lifecycle", "controls"],
  },
  {
    slug: "ai-sdlc",
    path: "/services/ai-sdlc",
    icon: Workflow,
    name: "AI adoption in software delivery",
    shortName: "AI pilot",
    offer: "AI pilot",
    summary: "Try AI on one task and compare time, cost and rework with similar changes.",
    audience: "Engineering leaders",
    planLabel: "Pilot plan",
    steps: [
      ["Baseline", "Measure how one team ships today."],
      ["Pilot", "Try one task with an agent and a human reviewer."],
      ["Decide", "Compare similar work before expanding the pilot."],
    ],
    deliverables: [
      ["Maturity assessment", "Place each team on the five-level model using evidence from repositories and pipelines."],
      ["Readiness checklist", "Verify permissions, test coverage and branch rules before agents write code."],
      ["Pilot setup", "Choose a task, document instructions and assign reviewers. Define when an agent must stop."],
      ["Rollout decision", "Review outcomes with the team. Choose which tasks to expand, adjust or pause."],
    ],
    measures: ["Delivery time", "Rework", "Acceptance checks", "Cost per success"],
    cta: { label: "Contact us", topic: "engagement" },
    detailLabel: "How a pilot works",
    guideHeading: "Guides for running an AI pilot",
    guides: ["", "foundation", "measurement", "stage-contract", "prove", "controls", "lifecycle"],
  },
  {
    slug: "ai-training",
    path: "/services/ai-training",
    icon: GraduationCap,
    name: "AI training for engineering teams",
    shortName: "AI code review workshops",
    offer: "AI code review workshops",
    summary: "Practice reviewing code written by an AI assistant.",
    audience: "Developers, tech leads & managers",
    planLabel: "Training plan",
    steps: [
      ["Verify", "Check builds, tests and branch rules."],
      ["Review", "Compare an AI change with the requirement."],
      ["Delegate", "Choose which tasks an agent can take on."],
    ],
    deliverables: [
      ["Guided labs", "Developers practice on real changes. Tech leads design reviews. Managers set approval rules."],
      ["Repository instructions", "Reusable skills, tests and a checklist for accepting, revising or rejecting agent output."],
      ["Readiness assessment", "Compare skills before and after the labs and agree on the next task to delegate."],
    ],
    measures: ["Reviewed changes", "First-pass acceptance", "Review time", "Escaped defects"],
    cta: { label: "Plan a workshop", topic: "training" },
    detailLabel: "Workshop outline",
    guideHeading: "Guides for reviewing AI code",
    guides: ["prove", "controls", "stage-contract", "foundation"],
  },
];

export const serviceBySlug = (slug: Service["slug"]) => services.find((s) => s.slug === slug);

export const featuredGuide = (service: Service) =>
  guideBySlug(service.slug === "ai-sdlc" ? "measurement" : service.guides[0]);
