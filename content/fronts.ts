import type { CategoryId } from "./types";

/**
 * The four fronts: Home, Design, Games and Music. Each is the site's bar, the page's sentence, then a
 * list of rows. To change a front, edit its rows here: reorder them, swap the pieces, change a heading.
 *
 * The rows and their names follow the Front builder (the "AC Front builder" artifact), so a layout laid
 * out there copies over row by row. Only the row styles the current layouts use are built
 * (components/front/Front.tsx); a style from the builder that is not listed below needs building first.
 *
 * In a heading's `meta` or a link's label, {design}, {games} and {music} become the number of pieces
 * on that front, {songs} the number of songs, and {count} the number of pieces in the row itself.
 */

export type FrontId = "home" | CategoryId;

/**
 * A piece on a front: a project's slug, a song written "song:Its Title" (content/songs.ts), or
 * something with a name and no page yet.
 */
export type Item = string | { name: string; line?: string };

/** A section's heading: a small label on a rule, with a count or a link at its right end. */
type Head = { heading: string; meta?: string; /** Makes the meta a link. */ metaHref?: string };

/**
 * A side column of the three-column row. `show` is how its pieces are drawn: "story" is the first with
 * a picture and the rest as headlines, "rows" is small thumbnail rows, "counts" is rows with a count line.
 */
export type Column = {
  label: string;
  link?: { label: string; href: string };
  items: Item[];
  show: "story" | "rows" | "counts";
  /** A closing paragraph under the list. "intro" is the practice's own intro from content/categories.ts. */
  aside?: "intro";
};

export type Row = { /** A double rule above the row. */ rule?: boolean } & (
  /** Three columns: a lead piece in the middle, a list either side. One column on phones, the lead first. */
  | {
      style: "three-cols";
      left: Column;
      centre: {
        project: string;
        /** A small line under the lead's own line. */
        note?: string;
        /** The lead's main action as a button, with its tags under it. */
        button?: boolean;
        /** The "Now playing" strip from content/person.ts. */
        playing?: boolean;
        /** A "Notes" line of links under everything. */
        notes?: Item[];
      };
      right: Column;
    }
  /** A large lead with a column of pictured stories beside it. */
  | { style: "lead-side"; lead: string; note?: string; side: Item[] }
  /** One piece in a panel: its picture, then its facts, tags and a button. */
  | { style: "capsule"; lead: string; /** The small label over the name. */ label: string }
  /** Picture cards, two, three or four across. An "Also" line of links can follow. */
  | ({ style: "cards"; across: 2 | 3 | 4; items: Item[]; alsoLabel?: string; also?: Item[] } & Head)
  /** A strip of square covers. `counts` adds each one's song count. */
  | ({ style: "cover-strip"; items: Item[]; counts?: boolean; alsoLabel?: string; also?: Item[] } & Head)
  /** Rows with a thumbnail, two columns of them on a wide screen. */
  | ({ style: "thumb-rows"; items: Item[]; size: "s" | "l" } & Head)
  /** Names and lines with no pictures. */
  | ({ style: "headlines"; items: Item[] } & Head)
  /** The practice's intro beside its "What I do" list, from content/categories.ts. */
  | { style: "what-intro" }
  /** About and Now playing, from content/home.ts and content/person.ts. */
  | { style: "about" }
);

export type Front = {
  /** The top: `kicker` is the small line over the sentence ("Games · 13 pieces"), `intro` the practice's intro under it. */
  top: { kicker?: boolean; intro?: boolean };
  rows: Row[];
};

const QF_NOTE = "Four case studies tell parts of it, each with a working piece you can try.";

export const fronts: Record<FrontId, Front> = {
  home: {
    top: {},
    rows: [
      {
        style: "three-cols",
        left: { label: "Featured projects", items: ["light-gray", "qf-mobile", "ac-music"], show: "story" },
        centre: { project: "quickframe-ai", note: QF_NOTE, notes: ["how-i-work", "product-builders-podcast"] },
        right: {
          label: "More design",
          link: { label: "All {design}", href: "/work" },
          items: ["newsday-interactives", "quickframe-marketplace", "newsday-com"],
          show: "story",
        },
      },
      {
        style: "cards",
        rule: true,
        across: 3,
        heading: "Games",
        meta: "{games} · All games →",
        metaHref: "/games",
        items: ["light-gray", "coin-and-castle", "monster-party"],
        also: ["bit-raptor", "calm-king", "tiny-kingdom-manager", "lg-vega-mini-adventure", "lg-tactics", "house-deck"],
      },
      {
        style: "cover-strip",
        heading: "Music",
        meta: "{music} · Listen →",
        metaHref: "/music",
        items: ["ac-music", "caravaggios-revenge", "saint-anthony", "septimus-adams", "acoustic-core", "kids", "ss4st", "bftz"],
        also: ["first-human", "misc"],
      },
      { style: "about" },
    ],
  },

  design: {
    top: { kicker: true },
    rows: [
      { style: "lead-side", lead: "quickframe-ai", note: QF_NOTE, side: ["quickframe-marketplace", "newsday-interactives", "newsday-com"] },
      {
        style: "cards",
        rule: true,
        across: 4,
        heading: "QuickFrame AI case studies",
        meta: "{count}",
        items: ["qf-mobile", "qf-design-system", "enhance-prompt", "shipped-in-code"],
      },
      { style: "thumb-rows", heading: "Notes", meta: "{count}", size: "l", items: ["how-i-work", "product-builders-podcast"] },
      { style: "what-intro" },
    ],
  },

  games: {
    top: { kicker: true, intro: true },
    rows: [
      { style: "capsule", lead: "light-gray", label: "Featured · Multiplayer world" },
      {
        style: "cards",
        across: 3,
        heading: "More games",
        meta: "{count}",
        items: ["bit-raptor", "calm-king", "tiny-kingdom-manager", "coin-and-castle", "lg-vega-mini-adventure", "light-gray-og"],
      },
      { style: "cards", rule: true, across: 3, heading: "Tabletop card games", meta: "{count}", items: ["monster-party", "lg-tactics", "house-deck"] },
      { style: "thumb-rows", rule: true, heading: "World building", meta: "{count}", size: "l", items: ["starter-box"] },
      { style: "headlines", heading: "Coming soon", meta: "{count}", items: [{ name: "Booty McMoonBoots" }, { name: "Inevitable Fate Tower Defense" }] },
    ],
  },

  music: {
    top: { kicker: true },
    rows: [
      {
        style: "three-cols",
        left: {
          label: "Songs",
          link: { label: "All {songs}", href: "https://anthonymusic.vercel.app/" },
          items: [
            "song:She Knows",
            "song:Should I Press the Button",
            "song:Soda Pop!",
            "song:Child Alive",
            "song:Complete (synthpop dance remix)",
            "song:Home",
            "song:Abby Dabby Do (Magic On the Move)",
            "song:Fine Specimen (10,000 BC)",
          ],
          show: "rows",
        },
        centre: { project: "ac-music", button: true, playing: true },
        right: { label: "Albums and a band", items: ["ss4st", "bftz"], show: "counts", aside: "intro" },
      },
      {
        style: "cover-strip",
        rule: true,
        heading: "Seven projects",
        meta: "{songs} songs",
        items: ["caravaggios-revenge", "saint-anthony", "septimus-adams", "acoustic-core", "kids", "first-human", "misc"],
        counts: true,
      },
    ],
  },
};
