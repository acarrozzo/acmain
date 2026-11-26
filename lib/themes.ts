/**
 * Site themes. Every page, the orbit, the working pieces and the media frames
 * read the same few colour tokens, so a theme is just a new set of them.
 *
 * Midnight and Paper are the site's own looks: their values live in
 * `app/globals.css` (`.dark` and `:root`) and they set no attribute. Every
 * other theme sets `data-t` on <html> and overrides the tokens from
 * `themeCss()`. The dark terminal themes are ported from Light Gray RPG's
 * palettes (`lg-ai-25/src/lib/theme/themes`): canvas, sunken or panel, raised
 * and hover map to paper and the three surfaces. The light ones are each
 * scheme's official light variant. Muted text was lifted on Nord, Tokyo Night
 * and Dracula so every text tone passes 4.5:1 on the page and on cards.
 *
 * A visitor picks one dark theme and one light theme; the light/dark button
 * flips between the two picks. Picks are kept in their browser (`DARK_KEY`,
 * `LIGHT_KEY`, and the mode in `MODE_KEY`) and applied before paint by
 * ThemeScript. Reset goes back to Midnight and Paper.
 */

export type ThemeMode = "dark" | "light";

export type Theme = {
  id: string;
  name: string;
  mode: ThemeMode;
  /** One line for the picker. */
  blurb: string;
  c: {
    paper: string;
    surface: string;
    surface2: string;
    surface3: string;
    ink: string;
    inkSoft: string;
    muted: string;
    line: string;
    lineStrong: string;
    accent: string;
    accentHi: string;
    /** Text on an accent fill. */
    accentInk: string;
  };
};

export const THEMES: Theme[] = [
  {
    id: "midnight",
    name: "Midnight",
    mode: "dark",
    blurb: "The house dark. Sky blue on a midnight blue-gray.",
    c: { paper: "#0f131a", surface: "#161b23", surface2: "#1d232d", surface3: "#262d39", ink: "#eceff3", inkSoft: "#c6ccd4", muted: "#8b929c", line: "rgba(236, 239, 243, 0.10)", lineStrong: "rgba(236, 239, 243, 0.22)", accent: "#7cc4f5", accentHi: "#b0dbf9", accentInk: "#0b0e12" },
  },
  {
    id: "paper",
    name: "Paper",
    mode: "light",
    blurb: "The house light. Newsprint ink blue on cool paper.",
    c: { paper: "#f7f8fa", surface: "#ffffff", surface2: "#eef1f5", surface3: "#e4e8ee", ink: "#12161b", inkSoft: "#313740", muted: "#5b6470", line: "rgba(18, 22, 27, 0.11)", lineStrong: "rgba(18, 22, 27, 0.22)", accent: "#24558f", accentHi: "#3b78c2", accentInk: "#ffffff" },
  },
  {
    id: "light-gray",
    name: "Light Gray RPG",
    mode: "dark",
    blurb: "My game's own colours. Cool slate and one gold.",
    c: { paper: "#07141d", surface: "#111f2b", surface2: "#20303f", surface3: "#344456", ink: "#ebeef3", inkSoft: "#c5cbd8", muted: "#8c97ab", line: "#20303f", lineStrong: "#425266", accent: "#efb045", accentHi: "#ffe183", accentInk: "#20303f" },
  },
  {
    id: "nord",
    name: "Nord",
    mode: "dark",
    blurb: "Arctic and north-bluish. Frost over a slate night.",
    c: { paper: "#2e3440", surface: "#353c4a", surface2: "#3b4252", surface3: "#434c5e", ink: "#d8dee9", inkSoft: "#c3ccda", muted: "#a0abbe", line: "#3f4859", lineStrong: "#535d70", accent: "#88c0d0", accentHi: "#8fbcbb", accentInk: "#2e3440" },
  },
  {
    id: "tokyo-night",
    name: "Tokyo Night",
    mode: "dark",
    blurb: "Neon signage over deep navy.",
    c: { paper: "#1a1b26", surface: "#1f2335", surface2: "#24283b", surface3: "#2f334d", ink: "#c0caf5", inkSoft: "#a9b1d6", muted: "#8a8fb0", line: "#292e42", lineStrong: "#414868", accent: "#7aa2f7", accentHi: "#89b4ff", accentInk: "#1a1b26" },
  },
  {
    id: "gruvbox",
    name: "Gruvbox",
    mode: "dark",
    blurb: "Retro groove. Warm earth over charcoal.",
    c: { paper: "#282828", surface: "#32302f", surface2: "#3c3836", surface3: "#504945", ink: "#ebdbb2", inkSoft: "#d5c4a1", muted: "#a89984", line: "#3c3836", lineStrong: "#665c54", accent: "#83a598", accentHi: "#8ec07c", accentInk: "#1d2021" },
  },
  {
    id: "dracula",
    name: "Dracula",
    mode: "dark",
    blurb: "Purple and pink on deep indigo.",
    c: { paper: "#282a36", surface: "#2f313d", surface2: "#383a48", surface3: "#414356", ink: "#f8f8f2", inkSoft: "#c9cbd6", muted: "#9a9eb3", line: "#3d4051", lineStrong: "#565a70", accent: "#bd93f9", accentHi: "#d6acff", accentInk: "#21222c" },
  },
  {
    id: "solarized-light",
    name: "Solarized Light",
    mode: "light",
    blurb: "Warm cream and a rust accent. Low glare.",
    c: { paper: "#fdf6e3", surface: "#fffcf2", surface2: "#eee8d5", surface3: "#e6dfc8", ink: "#073642", inkSoft: "#3c5159", muted: "#5b6e75", line: "rgba(7, 54, 66, 0.12)", lineStrong: "rgba(7, 54, 66, 0.24)", accent: "#b5400f", accentHi: "#cb4b16", accentInk: "#fdf6e3" },
  },
  {
    id: "gruvbox-light",
    name: "Gruvbox Light",
    mode: "light",
    blurb: "Retro groove in daylight. Faded blue on warm cream.",
    c: { paper: "#fbf1c7", surface: "#f9f5d7", surface2: "#f2e5bc", surface3: "#ebdbb2", ink: "#3c3836", inkSoft: "#504945", muted: "#665c54", line: "rgba(60, 56, 54, 0.14)", lineStrong: "rgba(60, 56, 54, 0.26)", accent: "#076678", accentHi: "#458588", accentInk: "#fbf1c7" },
  },
  {
    id: "tokyo-light",
    name: "Tokyo Night Light",
    mode: "light",
    blurb: "The city by day. Storm blue on cool gray.",
    c: { paper: "#d5d6db", surface: "#e1e2e7", surface2: "#cbccd2", surface3: "#c0c2ca", ink: "#343b58", inkSoft: "#40465e", muted: "#565a6e", line: "rgba(52, 59, 88, 0.14)", lineStrong: "rgba(52, 59, 88, 0.26)", accent: "#34548a", accentHi: "#2e7de9", accentInk: "#ffffff" },
  },
  {
    id: "alucard",
    name: "Alucard",
    mode: "light",
    blurb: "Dracula's daylight side. Purple on parchment.",
    c: { paper: "#fffbeb", surface: "#fffef8", surface2: "#f4efdb", surface3: "#e9e3cc", ink: "#1f1f1f", inkSoft: "#3b3a34", muted: "#635d48", line: "rgba(31, 31, 31, 0.12)", lineStrong: "rgba(31, 31, 31, 0.24)", accent: "#644ac9", accentHi: "#7862d0", accentInk: "#fffbeb" },
  },
];

export const DEFAULT_DARK = "midnight";
export const DEFAULT_LIGHT = "paper";
/** The visitor's picks: one theme per mode, plus which mode is showing. */
export const DARK_KEY = "ac-dark";
export const LIGHT_KEY = "ac-light";
export const MODE_KEY = "ac-theme";
/** Fired on window whenever the theme on screen or a pick changes, with the theme id as detail. */
export const THEME_EVENT = "ac-theme-change";

export const themeById = (id: string | null | undefined) => THEMES.find((t) => t.id === id);
export const isHouseTheme = (id: string) => id === DEFAULT_DARK || id === DEFAULT_LIGHT;
export const themesFor = (mode: ThemeMode) => THEMES.filter((t) => t.mode === mode);
const houseFor = (mode: ThemeMode) => (mode === "dark" ? DEFAULT_DARK : DEFAULT_LIGHT);
const keyFor = (mode: ThemeMode) => (mode === "dark" ? DARK_KEY : LIGHT_KEY);

/** A swatch for a theme: its page and its accent, split on the diagonal. */
export const themeSwatch = (t: Theme) => `linear-gradient(135deg, ${t.c.paper} 0 52%, ${t.c.accent} 52% 100%)`;

/** Token overrides for every theme but the house two. Rendered once into a <style> by the layout. */
export function themeCss(): string {
  return THEMES.filter((t) => !isHouseTheme(t.id))
    .map(({ id, mode, c }) => {
      const dark = mode === "dark";
      const v: Record<string, string> = {
        paper: c.paper,
        surface: c.surface,
        "surface-2": c.surface2,
        "surface-3": c.surface3,
        ink: c.ink,
        "ink-soft": c.inkSoft,
        muted: c.muted,
        line: c.line,
        "line-strong": c.lineStrong,
        rule: `color-mix(in srgb, ${c.ink} ${dark ? 34 : 38}%, transparent)`,
        accent: c.accent,
        "accent-hi": c.accentHi,
        "accent-ink": c.accentInk,
        "accent-soft": `color-mix(in srgb, ${c.accent} ${dark ? 14 : 10}%, transparent)`,
        glow: `color-mix(in srgb, ${c.accent} ${dark ? 35 : 25}%, transparent)`,
      };
      return `:root[data-t="${id}"]{${Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(";")}}`;
    })
    .join("");
}

/** The theme on screen right now. */
export function currentTheme(): string {
  const root = document.documentElement;
  const t = root.dataset.t;
  if (t && themeById(t)) return t;
  return root.classList.contains("dark") ? DEFAULT_DARK : DEFAULT_LIGHT;
}

/** The visitor's pick for a mode, or the house theme. */
export function pickFor(mode: ThemeMode): string {
  try {
    const id = localStorage.getItem(keyFor(mode));
    if (id && themeById(id)?.mode === mode) return id;
  } catch {
    /* no storage: the house theme */
  }
  return houseFor(mode);
}

/**
 * Put a theme on the page. Kept, it becomes the pick for its mode and its
 * mode becomes the one showing. With `keep` false it is only a preview:
 * nothing is saved, so closing the picker can put the kept theme back.
 */
export function applyTheme(id: string, keep = true) {
  const t = themeById(id) ?? themeById(DEFAULT_DARK)!;
  const root = document.documentElement;
  root.classList.toggle("dark", t.mode === "dark");
  root.dataset.theme = t.mode;
  if (isHouseTheme(t.id)) delete root.dataset.t;
  else root.dataset.t = t.id;
  if (keep) {
    try {
      localStorage.setItem(MODE_KEY, t.mode);
      if (isHouseTheme(t.id)) localStorage.removeItem(keyFor(t.mode));
      else localStorage.setItem(keyFor(t.mode), t.id);
    } catch {
      /* the theme still shows until reload */
    }
  }
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: t.id }));
}

/** The light/dark button: show the other mode, in the visitor's pick for it. */
export function flipMode() {
  const next: ThemeMode = document.documentElement.classList.contains("dark") ? "light" : "dark";
  applyTheme(pickFor(next));
}

/** Back to Midnight and Paper, staying in the mode that is showing. */
export function resetThemes() {
  try {
    localStorage.removeItem(DARK_KEY);
    localStorage.removeItem(LIGHT_KEY);
  } catch {
    /* nothing saved to clear */
  }
  applyTheme(houseFor(document.documentElement.classList.contains("dark") ? "dark" : "light"));
}
