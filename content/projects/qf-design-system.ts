import type { Project } from "../types";

export const qfDesignSystem: Project = {
  slug: "qf-design-system",
  name: "A design system rebuilt from code",
  short: "Design system",
  category: "design",
  kind: "Case study",
  status: "live",
  started: 2026,
  line: "The Figma library had drifted from what shipped. I rebuilt it from the code, with an agent doing the drawing and me setting the rules.",
  tags: ["Design system", "Figma", "AI workflow"],
  mark: "DS",
  facts: [
    { label: "Role", value: "Designer and builder" },
    { label: "Tools", value: "Claude Code, Figma MCP, Code Connect" },
    { label: "Time", value: "October 2026 onward" },
    { label: "Scale", value: "97 components, 88 linked to code" },
  ],
  body: [
    {
      demo: "parity-check",
      caption: "Run the check. October is the audit's real findings, laid out the way the file's parity panels report them. November is the same scan a month later.",
    },
    { heading: "The file no longer matched production (did it really ever?)" },
    "Designers and agents were both working from that file. An agent reading the wrong source produces wrong screens quickly. I wanted Figma and the code locked together, so anything built from either one would come out accurate.",
    { heading: "Four rules, and code wins" },
    "I gave the agent four rules. The code is the truth, so tokens and component source win, and Storybook is the visual check. Where a component and its token disagreed, Figma kept the value that shipped and carried a warning. Every page reports its own status, its source, what has drifted and who should fix it. The file never changes the code. It only records it.",
    {
      image: "/img/qfai/qfdsx-parity-panel.jpg",
      alt: "The Toast page in the QF.DSX Figma file. A panel on the left lists the component's code sources, inconsistencies, concerns and suggestions for engineering and design. Beside it are the Toast component variants.",
      caption: "One page of the file. The panel compares Figma to the shipped code and assigns each suggestion to engineering, design or both.",
    },
    { heading: "A day to build, a week to publish" },
    "The first version took a day: 377 variables, 78 styles, 41 components and 677 variants. To test it I moved a real project onto it, the Enterprise screens, 1,647 instances in all. Then I stopped and asked the team for feedback before going further.",
    "The first reply was the right question. Had I just made a third design system? The plan was to retire the old file and keep this one. Within a week it was a published library with 88 of 97 components linked to their source. The audit also turned up real defects, including a tooltip with no background, which got fixed in a jiff.",
    "A month later a scan showed the file 20 components and 40 variables behind production, because engineering kept shipping. The next day it matched again, and now it's synced every week.",
    { heading: "What I was after" },
    "I got here by slowly chipping away at what the tools could do. The goal was to tell Claude to look at a branch, read the ticket, the PRD and the Slack thread, and come back with production-ready Figma screens, connectors and annotations included, made the way I'd make them because of rules I set. The first time it worked was a whoa moment. It only holds up if the system underneath is accurate, which is why the file came first.",
    "The time this saves at setup has to go back into curating the output. First passes are messy, with redundant notes, extra labels and long explanations. I keep writing rules to make them cleaner, and nothing reaches a coworker until I've reviewed and pruned it.",
  ],
  entries: [
    { date: "2026-11-04", title: "Back in full parity", note: "A scan found the file 20 components and 40 variables behind production; a day later it matched again. Synced weekly from here." },
    { date: "2026-10-06", title: "Code Connect on 88 of 97 components" },
    { date: "2026-10-01", title: "The first version, in a day", note: "377 variables, 78 styles, 41 components and 677 variants, rebuilt from the code." },
  ],
};
