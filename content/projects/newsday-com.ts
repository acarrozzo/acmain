import type { Project } from "../types";

export const newsdayCom: Project = {
  slug: "newsday-com",
  name: "Newsday.com",
  category: "design",
  kind: "News site",
  status: "live",
  started: 2011,
  ended: 2023,
  facts: [
    { label: "Role", value: "Lead UI designer, then Director of UX & Design" },
    { label: "Time", value: "2011 to April 2023" },
    { label: "Team", value: "Three designers, as Director" },
  ],
  line: "Three redesigns of one of the biggest regional news sites in the country, and the module system behind the last one.",
  hero: "/img/p/newsday-com.webp",
  tags: ["Redesign", "Module system", "A/B"],
  body: [
    {
      demo: "module-homepage",
      caption: "Pick the news day and the homepage rebuilds itself from the same modules. A small model of the 2020 system, with invented headlines.",
    },
    "I worked on at least three complete redesigns of newsday.com within my twelve years there, with a small design team of three to four each time. For the most recent 2020 redesign I led and built the new modular system that would give structure and flexibility to our site. The homepage is built from a unique set of modules, and editors use whichever set of components makes sense for that day's news, from a quiet Tuesday to election night.",
    { heading: "Editors rebuild the homepage for the day's news" },
    "I was on it from the first kickoff meetings with stakeholders through research, wireframes, design, the front-end build, the beta and the launch. The most helpful thing I discovered was really understanding the mindset and goals of our editors, to create the right thing for them that gave versatility for their needs, while keeping boundaries that prevent visual or architectural combinations that don't look or function well.",
    { heading: "We tested changes after launch" },
    "A/B testing has proven to be effective in proving me and my assumptions wrong. For example, in one test, adding numbers to a headline list hurt click-through and adding photos helped, so the photos went onto the whole site, even though I was predicting the numbers would work better for reasons that obviously didn't pan out.",
    { heading: "Also at Newsday" },
    "I designed NewsdayTV, a streaming news site, so its interface would feel familiar to anyone who uses Netflix or Disney+. I designed and coded Sports Central, which schools and coaches use to track results and schedules. With marketing I designed Faces of Long Island. For major elections we took over the homepage to show the votes as they came in, and I designed and coded those data displays for years.",
    "The modular system from 2020 still runs newsday.com.",
  ],
  links: [{ label: "newsday.com", href: "https://www.newsday.com" }],
  entries: [
    {
      date: "2020",
      title: "The module system ships",
      note: "The 2020 newsday.com redesign, with a homepage editors can rebuild for any news situation.",
    },
  ],
};
