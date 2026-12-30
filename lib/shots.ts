import fs from "node:fs";
import path from "node:path";
import { DEV_TOOLS } from "@/lib/dev";
import type { Shot } from "@/components/ShotSheet";

/**
 * TEMPORARY, development only. Every screenshot in the library for a game,
 * for the "All screenshots" sheet at the bottom of its page.
 *
 * The library (assets/game-shots-src) and its web-sized copies
 * (public/img/shots, made by scripts/shot-sheet.mjs) are both outside git, so
 * on the live site there is nothing to read and this returns an empty list.
 */

/** A project's slug to its folder in the library, where the two differ. */
const FOLDER: Record<string, string> = {
  "light-gray": "light-gray-rpg",
  "lg-vega-mini-adventure": "lg-vega-mini",
};

type Entry = { n: number; file: string; view?: string; shows?: string };

export function shotsFor(slug: string): Shot[] {
  if (!DEV_TOOLS) return [];
  const folder = FOLDER[slug] ?? slug;
  try {
    const manifest = path.join(process.cwd(), "assets/game-shots-src", folder, "manifest.json");
    if (!fs.existsSync(manifest)) return [];
    const entries = JSON.parse(fs.readFileSync(manifest, "utf8")) as Entry[];
    const web = path.join(process.cwd(), "public/img/shots", folder);
    return entries
      .map((e) => ({ e, base: e.file.replace(/\.(png|jpe?g)$/i, "") }))
      .filter(({ base }) => fs.existsSync(path.join(web, `${base}.webp`)))
      .map(({ e, base }) => ({
        n: e.n,
        file: e.file,
        view: e.view ?? "desktop",
        shows: e.shows ?? "",
        src: `/img/shots/${folder}/${base}.webp`,
        thumb: `/img/shots/${folder}/${base}.t.webp`,
      }));
  } catch {
    return [];
  }
}
