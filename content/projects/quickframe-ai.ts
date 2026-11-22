import type { Project } from "../types";

export const quickframeAi: Project = {
  slug: "quickframe-ai",
  name: "QuickFrame AI",
  category: "design",
  kind: "Product",
  status: "live",
  started: 2025,
  line: "Studio-quality video ads in minutes. Product design on the AI video platform at MNTN.",
  tags: ["AI video", "Product design", "MNTN"],
  mark: "QF",
  hero: "/img/qfai/editor.webp",
  facts: [
    { label: "Role", value: "Senior Product Designer" },
    { label: "Covers", value: "Product design, the design system, front-end PRs" },
    { label: "Team", value: "The QuickFrame AI core pod" },
  ],
  body: [
    {
      image: "/img/qfai/hero-devices.webp",
      alt: "QuickFrame AI on a laptop and a phone. The laptop shows the video editor with a finished ad for an outdoor brand on the canvas and a timeline of eight scenes below it. The phone shows the Explore page.",
      plate: true,
      cutout: "/img/qfai/hero-devices-cut.webp",
      frame: "bare",
      width: "wide",
    },
    "QuickFrame AI lets anyone make a complete video ad for TV or social in minutes: brand profile, concept, script, voiceover, generation, editing, compliance checks, and a direct line to launch. Adweek named it the best generative AI platform of 2026.",
    "I work on it as a Senior Product Designer: product design, the design system, and enough of the front-end to ship PRs alongside the engineers. Four case studies tell parts of it, each with a working piece you can try: the app on a phone, the design system rebuilt from code, Enhance prompt, and the fixes I shipped myself.",
    { heading: "From a brief to a finished ad" },
    {
      image: "/img/qfai/explore-desktop.webp",
      alt: "The QuickFrame AI Explore page on a laptop: a heading asking what you are creating today, three featured tiles, and rows of AI tools and workflows to start from.",
      caption: "Explore is the front door. Every tile is a way to start: a tool, a workflow or a finished style.",
      device: "laptop",
    },
    {
      image: "/img/qfai/brand-profile.webp",
      alt: "A brand profile in QuickFrame AI on a laptop, open on the Brand kit tab, with the brand's logos, colors and fonts and a checklist of essentials beside them.",
      caption: "A brand profile holds the logos, colors, fonts and voice that every project made for that brand starts from.",
      device: "laptop",
    },
    {
      image: "/img/qfai/custom-ad.webp",
      alt: "The Create Custom Ad form in QuickFrame AI on a laptop: a brand picker set to Kings Trail Co., rows for adding characters, locations and products, a prompt describing a hiking boot ad, format buttons for 16:9 and 30 seconds, and a Generate button.",
      caption: "A custom ad starts from a prompt, reference assets, or both.",
      device: "laptop",
    },
    {
      image: "/img/qfai/editor.webp",
      alt: "The QuickFrame AI editor on a laptop: a finished ad frame on the canvas, the asset rail on the left, and a timeline with eight scenes, a logo, voiceover and music below.",
      caption: "The editor, where a generated ad gets cut, re-voiced and finished.",
      device: "laptop",
    },
    {
      image: "/img/qfai/phone-explore.webp",
      alt: "The Explore page on a phone, with featured tools stacked under a Create project button and a Create button in the centre of the tab bar.",
      caption: "The same app on a phone: Explore, and the asset library.",
      device: "phone",
      more: [
        {
          image: "/img/qfai/phone-assets.webp",
          alt: "The Assets page on a phone: tabs for videos, images and audio, a search field and a two-column grid of video thumbnails.",
        },
      ],
    },
    { aside: "The screens are rebuilt in Figma from the shipped code. Kings Trail Co. is an invented brand, and its footage is placeholder.", label: "About these images" },
  ],
  related: ["qf-mobile", "qf-design-system", "enhance-prompt", "shipped-in-code"],
  links: [{ label: "quickframe.com", href: "https://quickframe.com/" }],
};
