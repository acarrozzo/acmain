import type { Project } from "../types";

export const shippedInCode: Project = {
  slug: "shipped-in-code",
  name: "Fixes I shipped myself",
  short: "Shipped fixes",
  category: "design",
  kind: "Case study",
  status: "live",
  started: 2026,
  line: "Small things in QuickFrame AI that I noticed, designed and coded myself. Each one has a switch, so you can feel the difference.",
  tags: ["Front-end", "Craft", "QuickFrame AI"],
  mark: "FX",
  hero: "/img/qfai/timeline-zoom.webp",
  facts: [
    { label: "Role", value: "Found, designed and coded" },
    { label: "Where", value: "QuickFrame AI" },
  ],
  body: [
    {
      demo: "timeline-zoom",
      caption:
        "Start at two minutes and full zoom, then switch to After. A simplified model of the zoom logic; the 50 and 1,200 pixel figures come from the fix itself.",
    },
    { heading: "Zooming in on a long project" },
    "I found this one while editing. On a two-minute project, a two-second clip was about 50 pixels wide at full zoom, too small to trim. On a short project the same clip could reach 1,200 pixels.",
    "Zoom added a fixed amount of pixels, and its closest view was a share of the project's length. So the longer the project, the less you could zoom in. I changed zoom to set how much time fits on screen. Fully out always shows the whole timeline. Fully in always reaches the same close-up, however long the project is. The ruler labels now adjust to the zoom, and the slider's whole range works. Before, only its first two thirds did anything.",
    {
      image: "/img/qfai/timeline-zoom.webp",
      alt: "Two views of the QuickFrame AI timeline at full zoom on a two-minute project. Before: the ruler runs past sixty seconds, sixteen scenes fit on screen, and the selected two-second clip is a sliver. After: the ruler shows under three seconds and the same clip fills most of the width.",
      caption: "Full zoom on a two-minute project, before and after. Rebuilt in Figma from the shipped code; Kings Trail Co. is an invented brand.",
      plate: true,
    },
    "I filed the ticket, wrote the fix and put it on a preview environment with a three-minute comparison against production. Engineering reviewed it, and it merged in October 2026.",
    { heading: "One hover for every card" },
    "Every card in the app hovered its own way: Explore cards, project cards in three places, brand cards, asset cards. I gave them one treatment. The card rises a little, scales up, casts a shadow, lights a glow along its bottom edge and fades in a pill that says what a click will do. It runs for 240 milliseconds on one easing curve. Keyboard focus gets the same treatment, and it switches off for anyone who has asked for reduced motion.",
    {
      demo: "card-hovers",
      caption: "Hover or tab through the cards, then switch to After. The cards are stand-ins; the motion values are the ones in the change.",
    },
    { aside: "The hover change is on a preview branch in review. It isn't in production yet.", label: "Status, November 2026" },
  ],
  entries: [
    { date: "2026-10-08", title: "Timeline zoom fix merged", note: "Zoom now sets how much time fits on screen, so a long project zooms in as far as a short one." },
    { date: "2026-09-15", title: "One hover for every card", note: "Every card in the app hovers the same way, on a preview branch for review." },
  ],
};
