import type { Project } from "../types";

export const newsdayInteractives: Project = {
  slug: "newsday-interactives",
  name: "Newsday interactives",
  short: "Interactives",
  category: "design",
  kind: "Editorial",
  status: "live",
  line: "Investigative journalism that needed more than an article template. Two of them won Emmys.",
  hero: "/img/p/newsday-interactives.webp",
  tags: ["Investigative", "Emmy", "Video"],
  body: [
    {
      demo: "two-feeds",
      caption: "Two stand-in feeds on one clock. Swap whenever you like and the time holds. The original video belongs to Newsday.",
    },
    { heading: "The Fighter & The Father" },
    "Two videos of one story play on a single audio track. You can swap between them at any point and the sound never breaks. It's a documentary about MMA champion Chris Weidman, and I designed and coded the player's front end. The project content was created with the sports editors and the multimedia department. It won a New York Emmy in 2017.",
    { heading: "Long Island Divided" },
    "A three-year investigation into housing discrimination. Undercover testers of different races were sent to the same real estate agents, and the story shows on camera how differently they were treated. It's told with video, maps and the testers' own recordings. I was responsible for building out most of the dynamic data displays and unique interactives and visuals for the project. It won a second New York Emmy.",
    { heading: "Pathway to Power" },
    "An investigation into Long Island corruption that was years in the making. I was responsible for the interface, the chapter navigation, and the graphics for both the article and the video. These are the stories journalists live for, and it was satisfying to be part of the team that made it come together.",
    { heading: "And the rest" },
    "Custom pieces like these were the bread and butter of my Newsday years, for stories that needed more than the article template. I designed and coded the front end for Life After Football, MS-13 Killing Fields, Long Island at the Crossroads, Zombie Homes, an investigation into Nassau's tax system, a marathon tracker and a pizza smackdown competition.",
  ],
  links: [
    { label: "Long Island Divided", href: "https://projects.newsday.com/long-island/real-estate-agents-investigation/" },
  ],
  entries: [
    {
      date: "2019-11",
      title: "Long Island Divided publishes",
      note: "Three years of undercover testing of real estate agents, told with video, maps and the testers' own recordings. Later a second New York Emmy.",
      href: "https://projects.newsday.com/long-island/real-estate-agents-investigation/",
    },
    {
      date: "2017",
      title: "A New York Emmy for The Fighter & The Father",
      note: "A trip into the city for the 60th New York Emmy Awards, and a shiny trophy to boot.",
    },
  ],
};
