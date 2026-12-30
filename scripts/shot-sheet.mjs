/**
 * Makes web-sized copies of the game screenshot library for the "All
 * screenshots" sheet that shows at the bottom of game pages in development.
 *
 *   node scripts/shot-sheet.mjs
 *
 * Reads   assets/game-shots-src/<game>/manifest.json   (the library, not in git)
 * Writes  public/img/shots/<game>/<name>.webp          (1600 px on the long side)
 *         public/img/shots/<game>/<name>.t.webp        (a 360 px thumbnail)
 *
 * Both folders are in .gitignore, so none of this ships. Run it again after
 * adding shots to the library; files that are already up to date are skipped.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const LIB = path.join(root, "assets/game-shots-src");
const OUT = path.join(root, "public/img/shots");

if (!fs.existsSync(LIB)) {
  console.log("No library at assets/game-shots-src, nothing to do.");
  process.exit(0);
}

let made = 0, kept = 0, missing = 0;
for (const game of fs.readdirSync(LIB).sort()) {
  const manifest = path.join(LIB, game, "manifest.json");
  if (!fs.existsSync(manifest)) continue;
  const shots = JSON.parse(fs.readFileSync(manifest, "utf8"));
  fs.mkdirSync(path.join(OUT, game), { recursive: true });
  for (const s of shots) {
    const src = path.join(LIB, game, s.file);
    if (!fs.existsSync(src)) { missing++; continue; }
    const base = s.file.replace(/\.(png|jpe?g)$/i, "");
    const large = path.join(OUT, game, `${base}.webp`);
    const thumb = path.join(OUT, game, `${base}.t.webp`);
    const fresh = (f) => fs.existsSync(f) && fs.statSync(f).mtimeMs >= fs.statSync(src).mtimeMs;
    if (fresh(large) && fresh(thumb)) { kept++; continue; }
    await sharp(src).resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(large);
    await sharp(src).resize({ width: 360, height: 360, fit: "inside", withoutEnlargement: true }).webp({ quality: 72 }).toFile(thumb);
    made++;
  }
  console.log(game, shots.length);
}
console.log(`made ${made}, already up to date ${kept}, missing ${missing}`);
