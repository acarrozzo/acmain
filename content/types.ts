/**
 * The four nouns. Everything on the site is one of these.
 *
 *   Person   — one. Anthony. See `content/person.ts`.
 *   Category — a few. A practice you'll still have in twenty years. See `content/categories.ts`.
 *   Project  — many. A thing with a name and a status. One file each in `content/projects/`.
 *   Entry    — endless. A dated thing that happened to a project. Lives on its project.
 *              Kept as a record; no page shows entries (the log and changelogs were removed).
 *
 * The home page, category pages and project pages are all rendered
 * from these records. Adding a project never touches a layout.
 */

export type CategoryId = "design" | "games" | "music";

/** Where a project is in its life. Retirement is a status, not a deletion. */
export type Status =
  | "idea"
  | "paper"
  | "prototype"
  | "playable"
  | "live"
  | "resting"
  | "archived";

export type Link = { label: string; href: string };

/** A ghosted photo behind the top of a page, one per theme. */
export type Backdrop = { dark: string; light: string };

/**
 * `date` is "YYYY-MM-DD", "YYYY-MM" or "YYYY" — use the precision you
 * actually know. Sorting is string order, which works for all three.
 */
export type Entry = {
  date: string;
  title: string;
  note?: string;
  href?: string;
  /** The release this entry belongs to, e.g. "v0.1.8". */
  version?: string;
};

export type Fact = { label: string; value: string };

/**
 * How a piece of media is held on the page. "now" is the original tinted
 * stage with a window or a drawn device; "bare" is the picture alone; "hair"
 * adds one hairline; "lift" a soft shadow; "mat" a flat panel behind it.
 */
export type Frame = "now" | "bare" | "hair" | "lift" | "mat";
/** How wide media runs: the text column, a breakout (about 1.4x), or wide (about 1.8x). */
export type Width = "col" | "break" | "wide";

/**
 * A full-width image inside a project's story, with an optional caption.
 * A `plate` is a brand plate or artwork rather than a screenshot: it keeps
 * the frame but drops the window bar.
 */
export type Figure = {
  image: string;
  alt: string;
  caption?: string;
  plate?: boolean;
  /** Half the column, for artwork that needs no room. */
  half?: boolean;
  /** Draw the screenshot inside a device instead of a window: a laptop, or phones side by side. */
  device?: "laptop" | "phone";
  /** More screenshots beside the first, each in the same device. Phones only. */
  more?: { image: string; alt: string }[];
  /** Text beside the image, on the same stage; the image takes the left half. */
  note?: string;
  /** Buttons under the note. */
  links?: Link[];
  /** The same picture with a transparent background, shown instead of `image` when the frame is "bare". */
  cutout?: string;
  /** Frame and width for this figure. Left out, the page picks by the kind of media. */
  frame?: Frame;
  width?: Width;
  /** A link at the end of the caption, to the page that tells this picture's story. */
  to?: Link;
};

/** A self-hosted or hotlinked clip inside a story, with the same stage as a figure. */
export type Video = { video: string; caption?: string; poster?: string; /** 1:1 clip (a social cut) rather than 16:9. */ square?: boolean; /** Frame and width; on a row of clips the first clip's apply to the row. */ frame?: Frame; width?: Width };

/** A quietly highlighted paragraph that stands apart from the story, e.g. a later update. */
export type Aside = { aside: string; /** Small label above it, e.g. "Update, 2026". */ label?: string };

/** The working pieces in `components/demos`, by id. */
export type DemoId =
  | "timeline-zoom"
  | "card-hovers"
  | "enhance-prompt"
  | "rulebook-phone"
  | "parity-check"
  | "module-homepage"
  | "marketplace-run"
  | "two-feeds"
  | "board-rules"
  | "note-cleanup"
  | "morning-board"
  | "lg-rooms";

/** A working piece of the work, on the same stage as a figure. When a story opens on one, it leads the page. */
export type Demo = { demo: DemoId; caption?: string; frame?: Frame; width?: Width };

/** A small heading inside a long story, e.g. "The problem". */
export type Heading = { heading: string };

/** One piece of a project's story: a paragraph, a figure, a video, an aside, a working demo or a heading. */
export type Block = string | Figure | Video | Aside | Demo | Heading;

export const isFigure = (b: Block): b is Figure => typeof b !== "string" && "image" in b;
export const isVideo = (b: Block): b is Video => typeof b !== "string" && "video" in b;
export const isAside = (b: Block): b is Aside => typeof b !== "string" && "aside" in b;
export const isDemo = (b: Block): b is Demo => typeof b !== "string" && "demo" in b;
export const isHeading = (b: Block): b is Heading => typeof b !== "string" && "heading" in b;

export type Project = {
  slug: string;
  name: string;
  category: CategoryId;
  /** Short noun shown above the name: "Game", "Product", "Albums"… */
  kind: string;
  status: Status;
  /** Two or three short words for the moon on the home page orbit. Defaults to `name`. */
  short?: string;
  /** One line. Shows on cards and as the page subtitle. */
  line: string;
  /**
   * The project page's story: paragraphs, with figures between them when the
   * project has a story to tell. A page whose body carries figures
   * tells the story inline and skips the screenshot strip at the top.
   */
  body?: Block[];
  /** Hero image path under /public: the card image, and the strip's first slide. Optional; a typographic tile stands in. */
  hero?: string;
  /** The picture on the fronts, when it should differ from the hero (key art in place of a screenshot). */
  card?: string;
  /** Which part of the fronts' picture to keep when it is cropped. Left out, the middle. */
  cardFocus?: "top";
  /** Slugs of projects that belong under this one, shown as rows on its page (a product's case studies). */
  related?: string[];
  /** Where the project sits in its category's list. Left out, it is work; "notes" puts it in the Notes group. */
  group?: "notes";
  /** Extra images for the project page's screenshot strip. */
  gallery?: string[];
  /** Named screenshots that do not exist yet; shown as typographic tiles. */
  galleryPending?: string[];
  links?: Link[];
  /** The main action when it exists (Play, Listen, Buy). No href = not yet. */
  cta?: { label: string; href?: string };
  started?: number;
  ended?: number;
  entries?: Entry[];
  /** Two to four short words shown as chips on the capsule. */
  tags?: string[];
  /** Letters for the typographic tile when there is no hero. Default: initials. */
  mark?: string;
  /** Square artwork (albums) instead of 16:9. */
  square?: boolean;
  /** A thin accent bar under the card body, e.g. a project's accent color. */
  bar?: string;
  /** Current version label, e.g. "v0.1.8". */
  version?: string;
  /** Short paragraph for the project page's side rail. Defaults to `line`. */
  blurb?: string;
  /** Extra rows for the side rail: Stack, Players, Where to buy… */
  facts?: Fact[];
};

export type CategorySection = {
  title: string;
  items: { name: string; text: string }[];
};

export type Category = {
  id: CategoryId;
  /** URL segment: /work, /games, /music */
  slug: string;
  name: string;
  /** Nav label, when it differs from the name. */
  label?: string;
  tagline: string;
  /** Headline on the category page. */
  headline: string;
  intro: string[];
  /**
   * How the category page lists its projects: "featured" is a flat grid in
   * `featured` order (a portfolio); "status" groups them by where they are
   * in their life (a workshop), with filters and a featured banner.
   */
  listing: "featured" | "status";
  /** Ordered project slugs to show first. Anything not listed follows. */
  featured?: string[];
  /** Projects from other categories that also belong on this page. */
  also?: string[];
  /** Image for the category's tile on the home page. */
  hero?: string;
  /** This category's own backdrop, on its door and its project pages. Defaults to the site's. */
  backdrop?: Backdrop;
  sections?: CategorySection[];
  elsewhere?: Link[];
};
