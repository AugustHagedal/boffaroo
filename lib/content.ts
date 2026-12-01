// Everything on the page that is placeholder copy lives here.
// Swap these for the real thing and the page updates.

export const site = {
  name: "boffaroo",
  email: "mb@buffaroo.com",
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
  tone: "peach" | "ink" | "leaf" | "mandarin";
};

// PLACEHOLDER projects: codenames until real work goes in.
export const projects: Project[] = [
  {
    name: "Project Mango",
    kind: "Marketplace",
    platform: "iOS & Android",
    blurb: "A placeholder for the first app we want to show off here.",
    tone: "peach",
  },
  {
    name: "Project Kiwi",
    kind: "Booking",
    platform: "Web app",
    blurb: "A placeholder for a client build, with a line on what it changed.",
    tone: "ink",
  },
  {
    name: "Project Plum",
    kind: "Community",
    platform: "iOS",
    blurb: "A placeholder for an app that started as somebody's pitched idea.",
    tone: "leaf",
  },
  {
    name: "Project Fig",
    kind: "Internal tool",
    platform: "Web & desktop",
    blurb: "A placeholder for the unglamorous tool a team now can't work without.",
    tone: "mandarin",
  },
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

// PLACEHOLDER: the share is not decided yet.
export const ideaShare = "[PLACEHOLDER]%";
