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
    "Most of QuickFrame AI was built for desktop first. An early ticket asked whether the asset library should be read only on a phone, or not supported at all. The menus for editing images and filtering video were hidden, and on a small screen you couldn't use them. (This is not ideal.)",
    { heading: "The phone versions came first" },
    "From March 2026 I designed the phone versions of Explore, the asset library, and the video, image and audio generation screens.",
    { heading: "One sheet closed with a drag, the next with Back" },
    "In August I designed the updated Mobile Navigation. It was eight tickets, from the app shell through to billing. It started from an engineering proof of concept that proved the idea but wasn't consistent yet.",
    "So the design work was mostly rules. I wrote one way to dismiss every sheet, and a defined answer for what Back does after a deep link or a filter change. The primary center nav button action changes with its page. On Explore it reads Create. On Assets it follows the tab you're on: Add Video, Add Image or Add Audio.",
    {
      image: "/img/qfai/phone-three-up.webp",
      alt: "Three QuickFrame AI phone screens side by side. Explore, with a heading, a Create project button and two featured tool tiles. The same screen with a Create a New Project sheet open, offering Create Product Ad, Create Custom Ad and Create Blank Project. The Assets page, with Videos, Images and Audio tabs, a search field and a two-column grid of video thumbnails; its center button reads Add Video.",
      caption: "Explore, the Create sheet and Assets. The center button reads Create on Explore and Add Video on Assets. Rebuilt in Figma from the shipped code, with placeholder footage.",
      plate: true,
    },
    {
      image: "/img/qfai/mobile-browse-pages.webp",
      alt: "Three QuickFrame AI phone screens: the Styles page with search, filter chips and a two-column grid of ad styles; the Effects page with the same top bar, filters and tab bar; and an effect opened as a full-height sheet with a close button and a video player.",
      caption: "The live product. Every browse page shares one top bar, one filter pattern and one tab bar. Details open as a sheet you can swipe through.",
      plate: true,
    },
    { heading: "Built on a branch so engineering could try it" },
    "I built the nav in code on a branch and sent the product leads a working preview with a brief recorded walkthrough.",
    "The branch touched 256 files and wasn't merged. Engineering built the production version from it, and mobile navigation went live in October 2026.",  ],
  entries: [
    { date: "2026-10", title: "Mobile navigation goes live", note: "One top bar, one filter pattern, one tab bar, and sheets that all close the same way." },
    { date: "2026-08", title: "Mobile Nav v2, built on a branch", note: "Eight tickets in code, shared as a working preview with a 12-minute walkthrough." },
    { date: "2026-03", title: "Phone versions of Explore and the asset library" },
  ],
};
