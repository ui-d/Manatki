/**
 * Sample content for the marketing home page demos.
 *
 * Everything here is illustrative: five made-up campaigns, their palettes and
 * a fixed "link activity" series. Nothing is read from a workspace, and the
 * demos only ever keep state in the browser tab.
 */

export interface HomeProject {
  name: string;
  title: string;
  /** Index into the artwork sprite and the palette list. */
  art: number;
  /** Index into `FONTS`. */
  font: number;
  brief: string;
  poster: string;
  format: string;
  labels: readonly [string, string, string, string, string];
  idea: readonly [string, string];
  concept: readonly [string, string];
  points: readonly (readonly [string, string])[];
  finale: readonly [string, string];
  note: string;
}

export const PROJECTS: readonly HomeProject[] = [
  {
    name: "Pace",
    title: "Built for speed.",
    art: 1,
    font: 0,
    brief: "Create a bold running campaign for Pace.",
    poster: "First light",
    format: "Running campaign",
    labels: ["Cover", "Audience", "Creative idea", "Launch plan", "Invitation"],
    idea: ["For the runners", "up before dawn."],
    concept: ["First light.", "Fast feet."],
    points: [
      ["Tease", "Post hints of the route before sunrise."],
      ["Gather", "Invite local clubs to the starting line."],
      ["Replay", "Share a race recap shot by the runners."],
    ],
    finale: ["Meet us at", "the track."],
    note: "Saturday at 6 AM   /   East Gate",
  },
  {
    name: "Forma",
    title: "Brand Strategy",
    art: 0,
    font: 0,
    brief: "Create a brand strategy deck for Forma in soft purple.",
    poster: "Studio Notes",
    format: "Creative direction",
    labels: [
      "Cover",
      "Positioning",
      "Visual identity",
      "Principles",
      "Applications",
    ],
    idea: ["Design tools for", "small studios."],
    concept: ["Simple forms.", "Room to play."],
    points: [
      ["Shape", "Use one sculptural form as the focal point."],
      ["Color", "Pair a soft field of color with high-contrast type."],
      ["Rhythm", "Repeat simple shapes to suggest movement."],
    ],
    finale: ["One identity.", "Many surfaces."],
    note: "From studio notes to launch campaigns",
  },
  {
    name: "Still Studio",
    title: "Living with Nature",
    art: 2,
    font: 1,
    brief: "Showcase Still Studio’s homes in a minimalist portfolio.",
    poster: "Forest House",
    format: "Selected works",
    labels: ["Cover", "The brief", "Interior", "Materials", "Visit"],
    idea: ["A quiet home", "among the trees."],
    concept: ["Windows as", "living pictures."],
    points: [
      ["Concrete", "Deep walls shelter the rooms from summer sun."],
      ["Timber", "Oak softens the transition from inside to out."],
      ["Glass", "Low windows frame the garden at seat height."],
    ],
    finale: ["Visit the", "Forest House."],
    note: "Open studio   /   By appointment",
  },
  {
    name: "Zest!",
    title: "Zest!",
    art: 3,
    font: 1,
    brief: "Launch Zest’s summer citrus range with a playful deck.",
    poster: "Citrus Club",
    format: "Summer launch",
    labels: ["Cover", "Idea", "Grapefruit", "Flavors", "Tasting"],
    idea: ["A cold can for", "hot afternoons."],
    concept: ["Pink grapefruit.", "Real bite."],
    points: [
      ["Grapefruit", "Tart, pink, with just a little bitterness."],
      ["Tangerine", "A sweet start with a bright citrus finish."],
      ["Lime", "A clean, sharp squeeze of green."],
    ],
    finale: ["Taste the", "whole range."],
    note: "Find the yellow cart at the summer market",
  },
  {
    name: "Orbit",
    title: "Beyond the signal.",
    art: 4,
    font: 0,
    brief: "Make a blue investor deck for Orbit with orbital patterns.",
    poster: "Signal Report",
    format: "Investor briefing",
    labels: ["Cover", "Problem", "Product", "Workflow", "Pilot"],
    idea: ["Signals arrive", "in fragments."],
    concept: ["One view of", "the network."],
    points: [
      ["Connect", "Bring ground station feeds into one timeline."],
      ["Detect", "Identify gaps before the next transmission."],
      ["Resolve", "Give operators a shared recovery plan."],
    ],
    finale: ["Join our", "pilot program."],
    note: "A field trial for ground station operators",
  },
];

export const PROJECT_COUNT = PROJECTS.length;
export const SLIDE_COUNT = 5;

/** Short category shown on the hero thumbnail selector, one per project. */
export const EXAMPLE_KINDS: readonly string[] = [
  "Running campaign",
  "Brand strategy",
  "Architecture",
  "Summer launch",
  "Investor pitch",
];

/** [background, ink, accent, name] */
export const SCHEMES: readonly (readonly [string, string, string, string])[] = [
  ["#d4c3ff", "#26164b", "#8054fb", "Lilac"],
  ["#ff602e", "#221610", "#AB2B0D", "Orange"],
  ["#dce8ae", "#20371c", "#628441", "Sage"],
  ["#ffe27b", "#9c290e", "#ff7640", "Lemon"],
  ["#163de2", "#ffffff", "#68ebff", "Cobalt"],
];

/** Slide, post, story — in pixels. */
export const SIZES: readonly (readonly [number, number])[] = [
  [1920, 1080],
  [1080, 1080],
  [1080, 1920],
];
export const SIZE_NAMES: readonly string[] = ["Slide", "Post", "Story"];

export const FONTS: readonly string[] = ["Arial", "Georgia", "monospace"];
export const FONT_NAMES: readonly string[] = ["Sans", "Serif", "Mono"];

export const ARTWORK_NAMES: readonly string[] = [
  "Sculpture",
  "Runner",
  "Architecture",
  "Citrus",
  "Orbit pattern",
];

/** [title, description, icon symbol id] */
export const STEPS: readonly (readonly [string, string, string])[] = [
  [
    "Start with a prompt",
    "Describe the deck you need or import an existing brief. Add your website or brand guide to set the visual direction.",
    "spark",
  ],
  [
    "Edit the details",
    "Ask AI to rewrite a slide or adjust text, images, and colors in the editor. Try editing this sample cover below.",
    "pen",
  ],
  [
    "Present or export",
    "Present directly from Manatki, share a link, or import your editable PowerPoint file into Google Slides.",
    "screen",
  ],
];

export const STEP_NEXT_LABELS: readonly string[] = [
  "See the deck",
  "See export options",
  "Try the editor",
];

/** [badge, type, detail] */
export const EXPORT_OPTIONS: readonly (readonly [string, string, string])[] = [
  ["P", "PowerPoint", "PPTX"],
  ["S", "Google Slides", "Import PPTX"],
  ["A", "PDF", "PDF"],
  ["</>", "Web page", "HTML"],
];

/** Sample seconds spent per slide in the analytics demo. */
export const SLIDE_SECONDS: readonly number[] = [6, 19, 32, 12, 17];
export const VISIT_SECONDS = SLIDE_SECONDS.reduce((sum, s) => sum + s, 0);

/** The editable state of one example design. */
export interface Design {
  images: number;
  palette: number;
  fonts: number;
  sizes: number;
  title: string;
}

export type DesignChoice = "images" | "palette" | "fonts" | "sizes";

export interface Draft {
  current: Design;
  past: Design[];
  future: Design[];
  checks: boolean[];
}

export const ORIGINAL_DESIGNS: readonly Design[] = PROJECTS.map((p) => ({
  images: p.art,
  palette: p.art,
  fonts: p.font,
  sizes: 0,
  title: p.title,
}));

export function createDrafts(): Draft[] {
  return ORIGINAL_DESIGNS.map((original) => ({
    current: { ...original },
    past: [],
    future: [],
    checks: [false, false, false],
  }));
}

/** Wrap an index into [0, count). */
export function wrap(index: number, count: number): number {
  return ((index % count) + count) % count;
}
