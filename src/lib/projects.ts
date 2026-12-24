// Products Zweifel Tech LLC designed, built and sells. Home, Projects, Company and Support read this list.
// To retire a sold or discontinued product, set status to "retired": its tile and support section disappear.

export interface Project {
  slug: "foxtrail" | "midnight-alibi" | "vulpen-design" | "clever-fox-ui";
  name: string;
  tagline: string;
  description: string;
  category: string;
  platforms: string[];
  built: string[];
  primaryAction: { label: string; href: string; external: boolean };
  support: { help: string; helpLabel: string; email?: string; privacy: string; terms: string; deleteData?: string; note?: string };
  art: { image: string; alt: string };
  /** Tailwind color group from the --project-* tokens in index.css */
  colors: "ft" | "ma" | "vd" | "cf";
  status: "active" | "retired";
}

export const foxDeliveryArt = {
  small: "/brand/foxtrail-particles-720.webp",
  large: "/brand/foxtrail-particles-1600.webp",
  smallAvif: "/brand/foxtrail-particles-720.avif",
  largeAvif: "/brand/foxtrail-particles-1600.avif",
};

export const suspects = ["Ada", "Basil", "Clara"];

export const projects: Project[] = [
  {
    slug: "foxtrail",
    name: "Foxtrail",
    tagline: "Compare delivery time and cost with and without AI.",
    description: "Measure time, cost and success rates across AI-assisted software changes in Foxtrail. Compare similar work with and without AI.",
    category: "AI SDLC metrics",
    platforms: ["Self-hosted web app"],
    built: [
      "Compare similar changes from the same team and product.",
      "See what retries and failed attempts cost.",
      "Trace an outlier back to the work behind it.",
      "Give coding assistants access to code, team terms and decisions through MCP.",
    ],
    primaryAction: { label: "Open Foxtrail", href: "https://foxtrail.tech", external: true },
    support: {
      help: "https://docs.foxtrail.tech",
      helpLabel: "Documentation",
      email: "support@foxtrail.tech",
      privacy: "https://foxtrail.tech/privacy",
      terms: "https://foxtrail.tech/terms",
      note: "The privacy policy explains how to request deletion of your personal information.",
    },
    art: { image: "/brand/foxtrail.png", alt: "The Foxtrail logo, an orange fox head" },
    colors: "ft",
    status: "active",
  },
  {
    slug: "midnight-alibi",
    name: "Midnight Alibi",
    tagline: "Use the clues to work out who was in the room.",
    description: "Solve a Midnight Alibi mystery with two clues. Find the daily game, the mobile app and 80 cases in the printed puzzle book.",
    category: "Puzzle game and book",
    platforms: ["Web", "iPhone", "iPad", "Android"],
    built: [
      "Each case is graded by the deductions it takes to solve it.",
      "Play in a browser, on iOS or on Android.",
      "Save progress with Game Center or Google Play Games.",
      "Look up a case from the book by number in the app.",
    ],
    primaryAction: { label: "Get the game", href: "/midnight-alibi/", external: false },
    support: {
      help: "/midnight-alibi/how-to-play/",
      helpLabel: "How to play",
      privacy: "/midnight-alibi/privacy/",
      terms: "/midnight-alibi/terms/",
      deleteData: "/midnight-alibi/delete-account/",
      note: "Writing about your account? Include your Player ID from Settings, then About.",
    },
    art: { image: "/brand/midnight-icon.webp", alt: "Midnight Alibi game icon" },
    colors: "ma",
    status: "active",
  },
  {
    slug: "vulpen-design",
    name: "Vulpen Design",
    tagline: "Draw a floor plan and see the room in 3D.",
    description: "Compare a Vulpen Design floor plan with its furnished 3D view, check room dimensions and floor area, and explore file exports and team access.",
    category: "Floor-plan software",
    platforms: ["Installable web app for desktop and mobile"],
    built: [
      "Edit floor plans, check quantities and add title blocks.",
      "Export a PDF, DXF or DWG file.",
      "Use prepaid credits for AI room renders.",
      "Manage team seats and subscriptions in one place.",
    ],
    primaryAction: { label: "Open Vulpen Design", href: "https://vulpendesign.com", external: true },
    support: {
      help: "https://vulpendesign.com/contact",
      helpLabel: "Help and contact",
      email: "support@vulpendesign.com",
      privacy: "https://vulpendesign.com/privacy",
      terms: "https://vulpendesign.com/terms",
      note: "You can delete your account and its projects yourself in Account settings.",
    },
    art: {
      image: "/brand/vulpen-icon.webp",
      alt: "The Vulpen Design logo, a fox head on navy",
    },
    colors: "vd",
    status: "active",
  },
  {
    slug: "clever-fox-ui",
    name: "Clever Fox UI",
    tagline: "Give a React app motion people can feel.",
    description: "Add React components that respond to each press, hold and drag. Try Clever Fox UI in your browser, then install the free components without an account.",
    category: "React component library",
    platforms: ["React projects"],
    // Never state how many components there are, in total or by category.
    built: [
      "Every component and block has a live demo and a written guide. Try it before you install it.",
      "Add one component at a time. It arrives with its styles, an example and a guide.",
      "Light, dark and contrast themes come from one set of design tokens, so you can match your own colors.",
      "Components follow the reduced motion preference without any setup.",
    ],
    primaryAction: { label: "Open Clever Fox UI", href: "https://cleverfox.zweifel.tech", external: true },
    support: {
      help: "https://cleverfox.zweifel.tech/library/guides/",
      helpLabel: "Guides",
      email: "cleverfox-support@zweifel.tech",
      privacy: "https://cleverfox.zweifel.tech/privacy",
      terms: "https://cleverfox.zweifel.tech/terms",
      note: "Writing about a purchase? Use your checkout email and include the order reference. Never send your activation key or card details.",
    },
    art: { image: "/brand/clever-fox.svg", alt: "The Clever Fox UI logo, an orange fox head" },
    colors: "cf",
    status: "active",
  },
];

export const activeProjects = projects.filter((p) => p.status === "active");

export const productPath = (project: Project) => `/products/${project.slug}`;
export const productAt = (path: string) => activeProjects.find(p => productPath(p) === path.replace(/\/+$/, ""));
