// Everything on the page that is placeholder copy lives here.
// Swap these for the real thing and the page updates.

export const site = {
  name: "boffaroo",
  // Shown on the site, and where contact form submissions are sent.
  // It is a Google group that delivers to everyone on the team.
  email: "contact@boffaroo.com",
  description:
    "boffaroo is a developer house. Bring us a project, or pitch an app idea and own a slice of what we build.",
};

export const marquee = [
  "we build apps",
  "bring a project",
  "pitch an idea",
  "own a slice",
  "no price list",
];

export type Project = {
  name: string;
  kind: string;
  platform: string;
  blurb: string;
  tone: "peach" | "ink" | "leaf" | "mandarin" | "cream";
  /** Path to the app icon, e.g. "/icons/mango.png". Until set, the first letter stands in. */
  icon?: string;
  /** Headline projects get a slightly bigger bubble. */
  featured?: boolean;
  /** Where the live app is, e.g. "https://songle.dev". Shown as a link when the project is opened. */
  url?: string;
  /** Path to a preview image shown when the project is opened, e.g. "/work/songle.png". */
  shot?: string;
  /** True for the stand-in entries; they get a "Placeholder" label. */
  placeholder?: boolean;
};

// Real projects. Add new ones here; each one pushes a placeholder off the end.
const real: Project[] = [
  {
    name: "Songle",
    kind: "Music game",
    platform: "Web",
    blurb:
      "A daily song guessing game. Hear 0.1 seconds of a hit and name it. One daily song for everyone, unlimited rounds, artist and decade quizzes, and duels with friends.",
    tone: "ink",
    icon: "/icons/songle.png",
    shot: "/work/songle.png",
    url: "https://songle.dev",
    featured: true,
  },
  {
    name: "Juggler",
    kind: "Git client",
    platform: "macOS",
    blurb:
      "A free Git client for Mac. Browse branches and commit history, review diffs, and work with GitHub repositories.",
    tone: "ink",
    icon: "/icons/juggler.png",
    shot: "/work/juggler.jpg",
    url: "https://juggler-download.vercel.app",
    featured: true,
  },
  {
    name: "Hjorths smykker",
    kind: "Jewelry showcase",
    platform: "Web",
    blurb:
      "A showcase site for handmade jewelry, in Danish and English. The maker adds her own pieces, photos and text in an admin built just for her.",
    tone: "peach",
    icon: "/icons/hjorthsmykker.svg",
    shot: "/work/hjorthsmykker.jpg",
    url: "https://hjorthsmykker.dk",
  },
];

// How many bubbles the work section shows in total.
const TOTAL = 18;

// PLACEHOLDER projects: codenames until real work goes in.
// Each row is [codename, kind of app, platform]; replace with real projects.
const placeholders: [string, string, string][] = [
  ["Mango", "Marketplace", "iOS & Android"],
  ["Kiwi", "Booking", "Web app"],
  ["Plum", "Community", "iOS"],
  ["Fig", "Internal tool", "Web & desktop"],
  ["Lime", "Fitness", "iOS & Android"],
  ["Peach", "Food ordering", "Web app"],
  ["Cherry", "Events", "iOS"],
  ["Melon", "Finance", "Web app"],
  ["Guava", "Education", "iOS & Android"],
  ["Papaya", "Travel", "iOS"],
  ["Lychee", "Health", "Android"],
  ["Apricot", "Logistics", "Web & desktop"],
  ["Pomelo", "Music", "iOS & Android"],
  ["Quince", "Real estate", "Web app"],
  ["Yuzu", "Productivity", "Desktop"],
  ["Nectarine", "Retail", "iOS & Android"],
  ["Coconut", "Game", "iOS"],
  ["Date", "Dashboard", "Web app"],
];

const tones: Project["tone"][] = ["peach", "ink", "leaf", "mandarin", "cream"];
// PLACEHOLDER: which projects are the headliners.
const headliners = ["Mango", "Plum", "Peach", "Guava"];

const standIns: Project[] = placeholders.map(([name, kind, platform], i) => ({
  name: `Project ${name}`,
  kind,
  platform,
  blurb: `A placeholder for a ${kind.toLowerCase()} app, with a line on what it did.`,
  tone: tones[i % tones.length],
  featured: headliners.includes(name),
  placeholder: true,
}));

export const projects: Project[] = [
  ...real,
  ...standIns.slice(0, Math.max(0, TOTAL - real.length)),
];

export const steps = [
  {
    title: "Say hi",
    text: "Send a project or an idea. A few lines is plenty to start with.",
  },
  {
    title: "We talk it through",
    text: "No price list. We work out scope, timeline and cost with you.",
  },
  {
    title: "We build",
    text: "You see it take shape as we go, and you steer while it's still easy to change.",
  },
  {
    title: "We launch",
    text: "We ship it, and we stick around to keep it running.",
  },
];

// The share of an app that the person who pitched the idea keeps.
export const ideaShare = "20%";
