import type { Project } from "../types";

export const qfMobile: Project = {
  slug: "qf-mobile",
  name: "QuickFrame AI on a phone",
  short: "On a phone",
  category: "design",
  kind: "Case study",
  status: "live",
  started: 2026,
  line: "The app around the video editor, redesigned for the phone, with one set of rules for every sheet, tab and Back press.",
  tags: ["Mobile", "Navigation", "QuickFrame AI"],
  mark: "MB",
  hero: "/img/qfai/phone-three-up.webp",
  facts: [
    { label: "Role", value: "Product designer" },
    { label: "Scope", value: "The app around the editor" },
    { label: "Time", value: "March to October 2026" },
    { label: "Team", value: "The QuickFrame AI core pod" },
  ],
  body: [
    {
      demo: "rulebook-phone",
      caption:
        "Close the sheet any way you like, then switch to Before. A simplified recreation, not the production app.",
    },
    "QuickFrame AI makes video ads in minutes. The editor gets most of the attention, but the app around it, where people browse, generate and manage assets, has to work on a phone as well as it does on a laptop.",
    { heading: "The problem" },
    "Large parts of the app were built for desktop first. An early ticket asked whether the asset library should be read only on a phone, or not supported at all. Hidden menus for editing images and filtering video weren't usable on a small screen.",
    { heading: "What I did" },
    "Starting in March 2026 I designed the phone versions of Explore, the asset library, and the video, image and audio generation screens.",
    "In August I took on Mobile Nav v2: eight tickets covering the app shell, navigation and gestures, creation flows, search and filters, browse pages, bottom sheets and billing. It started from an engineering proof of concept that proved the idea but wasn't consistent yet. One sheet closed with a drag and the next closed with Back.",
    "So most of the work was deciding the rules. One way to dismiss every sheet. A defined answer for what Back does after a deep link or a filter change. A Create button that changes with its page: Create project on Explore, Create ad on TV, Add asset on Assets.",
    {
      image: "/img/qfai/phone-three-up.webp",
      alt: "Three QuickFrame AI phone screens side by side. Explore, with a heading, a Create project button and two featured tool tiles. The same screen with a Create a New Project sheet open, offering Create Product Ad, Create Custom Ad and Create Blank Project. The Assets page, with Videos, Images and Audio tabs, a search field and a two-column grid of video thumbnails; its centre button reads Add Video.",
      caption: "Explore, the Create sheet and Assets. The centre button reads Create on Explore and Add Video on Assets. Rebuilt in Figma from the shipped code, with placeholder footage.",
      plate: true,
    },
    {
      image: "/img/qfai/mobile-browse-pages.webp",
      alt: "Three QuickFrame AI phone screens: the Styles page with search, filter chips and a two-column grid of ad styles; the Effects page with the same top bar, filters and tab bar; and an effect opened as a full-height sheet with a close button and a video player.",
      caption: "The live product. Every browse page shares one top bar, one filter pattern and one tab bar. Details open as a sheet you can swipe through.",
      plate: true,
    },
    { heading: "Designed on a branch" },
    "I built the eight tickets in code on a branch, then sent the product leads a working preview and a 12-minute walkthrough. It showed what was covered, about 90%, and what was still open.",
    "The branch touched 256 files and wasn't merged. Engineering built production from it, and mobile navigation went live in October 2026.",
    { heading: "What happened" },
    "Mobile now has its own dashboard, with subscriber conversion as the measure of success. I don't have a clean before and after to show you. Pricing and promotions changed in the same weeks, so I'm not crediting navigation with a lift.",
  ],
  entries: [
    { date: "2026-10", title: "Mobile navigation goes live", note: "One top bar, one filter pattern, one tab bar, and sheets that all close the same way." },
    { date: "2026-08", title: "Mobile Nav v2, built on a branch", note: "Eight tickets in code, shared as a working preview with a 12-minute walkthrough." },
    { date: "2026-03", title: "Phone versions of Explore and the asset library" },
  ],
};
