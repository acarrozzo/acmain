import type { Project } from "../types";

export const quickframeAi: Project = {
  slug: "quickframe-ai",
  name: "QuickFrame AI",
  category: "design",
  kind: "Product",
  status: "live",
  line: "Studio-quality video ads in minutes. Product design on the AI video platform at MNTN.",
  tags: ["AI video", "Product design", "MNTN"],
  mark: "QF",
  body: [
    "QuickFrame AI lets anyone make a complete video ad for TV or social in minutes: brand profile, concept, script, voiceover, generation, editing, compliance checks, and a direct line to launch. Adweek named it the best generative AI platform of 2026.",
    "I work on it as a Senior Product Designer: product design, the design system, and enough of the front-end to ship PRs alongside the engineers. Four case studies tell parts of it, each with a working piece you can try: the app on a phone, the design system rebuilt from code, Enhance prompt, and the fixes I shipped myself.",
  ],
  links: [
    { label: "On a phone", href: "/work/qf-mobile" },
    { label: "Design system", href: "/work/qf-design-system" },
    { label: "Enhance prompt", href: "/work/enhance-prompt" },
    { label: "Shipped fixes", href: "/work/shipped-in-code" },
    { label: "quickframe.com", href: "https://quickframe.com/" },
  ],
};
