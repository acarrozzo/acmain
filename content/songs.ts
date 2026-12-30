/**
 * The songs at AC Music, by project. The Music front lists some of them and counts all of them.
 * A song has no page of its own: on a front it links to its project's page.
 */
export type Song = { title: string; /** A project slug. */ project: string; /** The song's own artwork; left out, its project's cover stands in. */ art?: string };

type Entry = string | [title: string, art: string];

const SETS: { project: string; genre: string; list: Entry[] }[] = [
  {
    project: "caravaggios-revenge",
    genre: "Alt-rock",
    list: [
      "Suicide Booth",
      ["Should I Press the Button", "/img/p/caravaggios-revenge-button.webp"],
      ["Child Alive", "/img/p/caravaggios-revenge-child-alive.webp"],
      ["U", "/img/p/caravaggios-revenge-u.webp"],
      ["Changes", "/img/p/caravaggios-revenge-changes.webp"],
      "Feel This",
      "Only Photographs",
      "Give Me",
      "Paydenpayne",
    ],
  },
  {
    project: "saint-anthony",
    genre: "Hip-hop",
    list: ["She Knows", ["Soda Pop!", "/img/p/saint-anthony-soda-pop.webp"], "Blessed", "AC1", "Weird", "The Healthiest Dessert"],
  },
  {
    project: "septimus-adams",
    genre: "Remixes",
    list: ["Complete (synthpop dance remix)", ["Child Alive (ambient ghost remix)", "/img/p/septimus-adams-child-alive.webp"], "I Plant a Tree"],
  },
  { project: "acoustic-core", genre: "Acoustic", list: ["Home"] },
  {
    project: "kids",
    genre: "Adventure",
    list: ["Abby Dabby Do (Magic On the Move)", "The Three Keys (Alex's Quest)", "Captain Alex and the Backyard Galaxy", "The Carrozzo Song"],
  },
  { project: "first-human", genre: "Hip-hop", list: ["Fine Specimen (10,000 BC)"] },
  { project: "misc", genre: "Odds and ends", list: ["Because of You", "I'm a Fire Truck", "Numbers"] },
];

export const songs: Song[] = SETS.flatMap((s) =>
  s.list.map((e) => (typeof e === "string" ? { title: e, project: s.project } : { title: e[0], project: s.project, art: e[1] })),
);

/** The one word a project's songs go by on a front: "Saint Anthony · Hip-hop". */
export const songGenre: Record<string, string> = Object.fromEntries(SETS.map((s) => [s.project, s.genre]));

/** Counts that the list above cannot give: albums, a demo, songs still on the way. */
const COUNT_AS: Record<string, string> = {
  kids: "4 songs · 2 on the way",
  ss4st: "3 albums · 44 songs",
  bftz: "4-song demo",
};

/** The small count line under a music project: "9 songs". Nothing for a project with no songs listed. */
export function songCount(project: string): string | undefined {
  if (COUNT_AS[project]) return COUNT_AS[project];
  const n = songs.filter((s) => s.project === project).length;
  return n ? `${n} ${n === 1 ? "song" : "songs"}` : undefined;
}
