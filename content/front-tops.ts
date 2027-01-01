import type { CategoryId } from "./types";
import { categories } from "./categories";
import { home } from "./home";

/**
 * TRIAL (30 Dec 2026): the looks and the wording a front's top can have, for trying in place with the
 * temporary picker (components/front/FrontTune.tsx). `content/fronts.ts` names the look and the wording
 * each front uses; the live site draws only those. Once they are settled, the unused wording goes and
 * the kept wording moves back to content/home.ts and content/categories.ts.
 *
 * Links are written [text](href), as in content/home.ts.
 */

/** How the top is set. `main` is the piece set as the page's heading; `line` adds the supporting line. */
export type TopLook = "sentence" | "sentence-line" | "headline" | "statement" | "split" | "quiet" | "quiet-centre";

export const TOP_LOOKS: { id: TopLook; name: string; main: "head" | "sentence"; line: boolean }[] = [
  /** One sentence, centred, 30px. What every front had on 29 Dec. */
  { id: "sentence", name: "Sentence", main: "sentence", line: false },
  /** The same sentence with a small muted line under it. What Games had on 29 Dec. */
  { id: "sentence-line", name: "Sentence + line", main: "sentence", line: true },
  /** A short headline, centred, up to 46px, over one supporting line. */
  { id: "headline", name: "Headline + line", main: "head", line: true },
  /** The short headline alone, centred, up to 58px. The strongest. */
  { id: "statement", name: "Statement", main: "head", line: false },
  /** The short headline on the left, the supporting line on the right, on one row. */
  { id: "split", name: "Split", main: "head", line: true },
  /** One sentence at text size on the left. The least. */
  { id: "quiet", name: "Quiet", main: "sentence", line: false },
  /** The same quiet sentence, centred under the bar. */
  { id: "quiet-centre", name: "Quiet, centered", main: "sentence", line: false },
];

/**
 * One wording of a top, in the three forms the looks draw from: a short headline, the same thing as
 * one full sentence, and a line that supports the headline.
 */
export type TopCopy = { id: string; name: string; head: string; sentence: string; line: string };

const MNTN = "[MNTN](https://www.mntn.com)";
const QF = "[QuickFrame AI](https://ai.quickframe.com)";
const cat = (id: CategoryId) => categories.find((c) => c.id === id)!;

export const tops: Record<"home" | CategoryId, TopCopy[]> = {
  home: [
    {
      id: "1",
      name: "As it is",
      head: "I design and build products.",
      sentence: home.h1,
      line: `For ${MNTN}, on ${QF}. I also love making [games](/games), [music](/music) and other experiments.`,
    },
    {
      id: "2",
      name: "Three words",
      head: "Design, games, music.",
      sentence: "Design, [games](/games), [music](/music) and other experiments.",
      line: home.h1,
    },
    {
      id: "3",
      name: "Host",
      head: "Hey, what's up.",
      sentence: `Hey, what's up. ${home.h1}`,
      line: home.h1,
    },
    {
      id: "4",
      name: "Role",
      head: "Senior Product Designer at MNTN.",
      sentence: `Senior Product Designer at ${MNTN}, on ${QF}. I also love making [games](/games), [music](/music) and other experiments.`,
      line: `On ${QF}. Before that, twelve years at Newsday. I also love making [games](/games), [music](/music) and other experiments.`,
    },
  ],
  design: [
    {
      id: "1",
      name: "As it is",
      head: "Product design, design systems, front-end.",
      sentence: cat("design").headline,
      line: "QuickFrame AI at MNTN now. Twelve years at Newsday before that.",
    },
    {
      id: "2",
      name: "Hand-coded",
      head: "I hand-coded front-ends before it was called engineering.",
      sentence: "I hand-coded front-ends before it was called engineering. These days that means Figma and React in the same week.",
      line: "These days that means Figma and React in the same week, and PRs alongside the engineers.",
    },
    {
      id: "3",
      name: "The work",
      head: "The work.",
      sentence: "The work: product design, design systems, and the front-end to make them real.",
      line: cat("design").headline,
    },
  ],
  games: [
    {
      id: "1",
      name: "As it is",
      head: "Twenty years of games.",
      sentence: cat("games").headline,
      line: cat("games").intro[0],
    },
    {
      id: "2",
      name: "Where they live",
      head: "In my head, on paper, on the table, and in the browser.",
      sentence: "Games in my head, on paper, on the table, and in the browser.",
      line: "Games I've been making for twenty years. Some are playable today.",
    },
    {
      id: "3",
      name: "Short",
      head: "Games.",
      sentence: "Games in the browser, on paper and on the table.",
      line: "In the browser, on paper, on the table.",
    },
  ],
  music: [
    {
      id: "1",
      name: "As it is",
      head: "Thirty years of songs.",
      sentence: cat("music").headline,
      line: "Three albums, one band, and nine projects under one roof.",
    },
    {
      id: "2",
      name: "Heard",
      head: "Finally heard the way I always imagined them.",
      sentence: "Thirty years of songs, finally heard the way I always imagined them.",
      line: "Thirty years of songs, three albums and one band.",
    },
    {
      id: "3",
      name: "Short",
      head: "Music.",
      sentence: "Thirty years of songs, three albums and one band.",
      line: "Thirty years of songs, three albums, one band.",
    },
  ],
};
