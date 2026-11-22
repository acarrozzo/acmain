import type { Project } from "../types";

export const enhancePrompt: Project = {
  slug: "enhance-prompt",
  name: "Enhance prompt",
  short: "Enhance prompt",
  category: "design",
  kind: "Case study",
  status: "live",
  started: 2026,
  line: "Helping people write better prompts for video, and dropping the design that didn't help.",
  tags: ["AI", "Prompting", "QuickFrame AI"],
  mark: "EP",
  hero: "/img/qfai/enhance-shipped.webp",
  facts: [
    { label: "Role", value: "Product designer" },
    { label: "Time", value: "September to November 2026" },
    { label: "Shipped", value: "November 3, 2026" },
  ],
  body: [
    {
      demo: "enhance-prompt",
      caption: "One short prompt and the three designs the team weighed. Try each, pick the one you'd ship, then see what happened. The rewrite is written ahead of time.",
    },
    "QuickFrame AI turns a prompt into a video ad. Short, vague prompts make weak videos, and a weak video costs credits to redo. The question was how far the product should step in to help.",
    { heading: "Three ways to help" },
    "The first rounds explored an Auto-enhance toggle that quietly rewrote the prompt before generating. Beside it sat two visible options: an Enhance prompt button that rewrites the prompt in place, where you can read it and undo it, and a nudge before Generate when a prompt looks too short.",
    {
      image: "/img/qfai/enhance-options.webp",
      alt: "Three versions of the same prompt box holding the prompt hiking boot ad, upbeat. Auto-enhance has a switch under the box and is marked dropped in October 2026. Enhance prompt has a button under the box and is marked shipped November 3. Nudge shows a short-prompt caution with two choices, Enhance prompt and Generate anyway, and is marked designed, not shipped.",
      caption: "The three designs side by side, with how each one ended. Drawn in Figma for this page.",
      plate: true,
    },
    { heading: "Evidence over preference" },
    "Engineering ran an evaluation of the rewrites, and the silent background rewrite didn't make better videos. So in October the toggle was dropped, even though it was designed and ready. What stayed was the version people can see and undo.",
    "Design review asked for the short-prompt warning to sit inline instead of in a modal, so the nudge became a caution under the prompt with two choices: Enhance prompt, or Generate anyway. The Improve button in Custom Ad became Enhance too, with the same in-place rewrite and one label everywhere.",
    { heading: "A missing piece" },
    "Undo needed a toast, and the design system didn't have one. I designed it in the Figma library, matched to the structure of MNTN's core components, and it shipped with the Enhance work. Enhance prompt went live on November 3, 2026.",
    {
      image: "/img/qfai/enhance-shipped.webp",
      alt: "A QuickFrame AI page titled Create Custom Ad. The prompt box holds a full paragraph describing a hiking boot ad. Under it is an Enhance prompt button, and at the top right a toast reads Prompt enhanced, review it, add details, then generate, with an Undo button.",
      caption: "What shipped: the rewrite lands in the prompt box, and the toast offers Undo. Rebuilt in Figma from the shipped code; the page around the prompt is simplified.",
    },
  ],
  entries: [
    { date: "2026-11-03", title: "Enhance prompt ships", note: "A one-click rewrite in place, with Undo in a new toast." },
    { date: "2026-10-22", title: "Auto-enhance dropped", note: "An evaluation showed silent rewrites didn't make better videos, so the visible version won." },
  ],
};
