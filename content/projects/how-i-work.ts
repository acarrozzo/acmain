import type { Project } from "../types";

export const howIWork: Project = {
  slug: "how-i-work",
  name: "How I work now",
  short: "How I work",
  category: "design",
  kind: "Note",
  group: "notes",
  status: "live",
  started: 2026,
  line: "Agents that read the code, the tickets and the threads, rules that keep their output in line, and a person who prunes everything before it ships.",
  tags: ["AI workflow", "Claude Code", "Figma MCP"],
  mark: "HW",
  facts: [
    { label: "Tools", value: "Claude Code, Figma MCP, Code Connect" },
    { label: "Signals", value: "Jira, Slack, Figma, Datadog, Mixpanel" },
  ],
  body: [
    {
      demo: "board-rules",
      caption: "Switch a rule off to see the board without it. Real rules, lightly paraphrased.",
    },
    "I found this way of working slowly, chipping away at what the tools could do. Now a large ticket starts the same way every time.",
    { heading: "The routine" },
    "I open a Claude Code session and point it at everything that matters: the Jira tickets, the Slack threads, the Figma files. Once it understands the task, it rebuilds the base screens I need in Figma, desktop and phone, straight from production. From there I direct it through concepts and variations, and use it as a partner to critique the options.",
    "Short rule files keep the output consistent. They say how a board is laid out, where notes go, which components to use, and what never to do.",
    { heading: "The catch" },
    "It saves a lot of time at the start of a project, especially in setup. That time has to go back into curating the output. First passes are messy: redundant notes, extra labels, long explanations. I keep writing rules to get closer to what I'd make by hand, and I keep one rule for myself: nothing reaches a coworker until I've reviewed, edited and pruned it.",
    { demo: "note-cleanup", caption: "Step through an agent's first pass as it gets pruned to what a coworker sees. An invented example." },
    { heading: "Tools of my own" },
    "Feedback lives everywhere: tickets, documents, Slack, Figma. So I built a morning scan that reads all of them and gives me one page of what needs my response, what's moving and what's just FYI, with a way to send notes straight back to Claude. A crit pass reviews Figma frames and leaves its notes on them. A weekly UX pulse reads Datadog and Mixpanel to catch problems before users report them. And small front-end fixes I ship myself, so they don't wait in a queue.",
    { demo: "morning-board", caption: "The morning board, with sample data. A note you leave is saved for the next scan; nothing is sent." },
    "None of it holds up if the design system underneath is wrong, which is why I rebuilt that first. Another team at MNTN has since asked to adopt the workflow.",
    { heading: "Where I land" },
    "I want as little as possible between code and design. A tool that sits in the middle has to offer something I can't get from agents connected to the real sources.",
  ],
  entries: [
    { date: "2026-11-02", title: "Shared the workflow with the design team", note: "The routine, the lessons, and the rule about pruning before you send." },
    { date: "2026-11-02", title: "A weekly UX pulse", note: "Datadog and Mixpanel, read the same way every week, compared with the week before." },
    { date: "2026-10-23", title: "A morning board", note: "One page of what needs my response, built from Jira, Slack, Figma and GitHub." },
  ],
};
