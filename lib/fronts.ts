import { fronts, type Item, type Row } from "@/content/fronts";
import { songCount, songGenre, songs } from "@/content/songs";
import type { CategoryId, Project } from "@/content/types";
import { initials, projectBySlug, projectPath } from "@/lib/content";

/** What a row needs to draw one piece, whatever it is: a project, a song, or a name with no page yet. */
export type Piece = {
  key: string;
  name: string;
  line: string;
  /** Where it goes. Left out for something with no page yet. */
  href?: string;
  image?: string;
  /** Which part of the picture to keep when it is cropped. */
  focus?: "top";
  square: boolean;
  /** Letters for the tile when there is no picture. */
  mark: string;
  kind: string;
  /** A music project's count line: "9 songs". */
  count?: string;
  /** The project behind the piece, for rows that show its facts, tags or main action. */
  project?: Project;
};

const lettersOf = (name: string) => name.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

function projectOr(slug: string): Project {
  const p = projectBySlug(slug);
  if (!p) throw new Error(`content/fronts.ts names a project that does not exist: "${slug}"`);
  return p;
}

/** Look a front's item up: a project slug, "song:Title", or a bare name. */
export function piece(item: Item): Piece {
  if (typeof item !== "string") return { key: item.name, name: item.name, line: item.line ?? "", square: false, mark: lettersOf(item.name), kind: "Coming soon" };
  if (item.startsWith("song:")) {
    const title = item.slice(5);
    const s = songs.find((x) => x.title === title);
    if (!s) throw new Error(`content/fronts.ts names a song that is not in content/songs.ts: "${title}"`);
    const p = projectOr(s.project);
    return { key: item, name: s.title, line: `${p.name} · ${songGenre[s.project] ?? p.kind}`, href: projectPath(p), image: s.art ?? p.hero, square: true, mark: initials(p), kind: "Song" };
  }
  const p = projectOr(item);
  return {
    key: p.slug,
    name: p.name,
    line: p.line,
    href: projectPath(p),
    image: p.card ?? p.hero,
    focus: p.cardFocus,
    square: Boolean(p.square),
    mark: initials(p),
    kind: p.kind,
    count: p.category === "music" ? songCount(p.slug) : undefined,
    project: p,
  };
}

/** Every piece a row shows as a piece of its own. Links in an "Also" line count; guests from another practice are filtered by the caller. */
function itemsOf(row: Row): Item[] {
  switch (row.style) {
    case "three-cols": return [...row.left.items, row.centre.project, ...(row.centre.notes ?? []), ...row.right.items];
    case "lead-side": return [row.lead, ...row.side];
    case "capsule": return [row.lead];
    case "cards":
    case "cover-strip": return [...row.items, ...(row.also ?? [])];
    case "thumb-rows":
    case "headlines": return row.items;
    default: return [];
  }
}

/** How many pieces a practice's front shows: its own projects, plus the things with no page yet. Songs are not pieces. */
export function pieceCount(id: CategoryId): number {
  const seen = new Set<string>();
  for (const row of fronts[id].rows) {
    for (const item of itemsOf(row)) {
      if (typeof item !== "string") seen.add(item.name);
      else if (!item.startsWith("song:") && projectOr(item).category === id) seen.add(item);
    }
  }
  return seen.size;
}

/** Fill the counts into a heading's meta or a link's label. `count` is the number of pieces in the row. */
export function fill(text: string, count?: number): string {
  return text.replace(/\{(design|games|music|songs|count)\}/g, (_, k: string) => {
    if (k === "songs") return String(songs.length);
    if (k === "count") return String(count ?? 0);
    return String(pieceCount(k as CategoryId));
  });
}
