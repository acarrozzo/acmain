/**
 * Sixteen rooms around Light Gray's Grassy Field Crossroads, ported from the
 * rebuild's seed (prisma/seed.ts). Grid cells come from the game's own map
 * positions (room-map-positions.ts); search lines from search-loot.js and
 * search-reveal-state.js.
 */

export type Dir = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";

export type RoomId = "001" | "002" | "003" | "003c" | "004" | "005" | "006" | "007" | "008" | "013" | "014" | "020" | "021" | "022" | "026" | "029";

/** Rooms that exits lead to but that sit outside this slice. */
export type FarId = "009" | "011" | "017" | "019" | "023" | "027" | "028" | "610";

export type Find = string | { text: string; min: number; max: number };

export type Search =
  | { kind: "reveal"; dir: Dir; found: string; note: string; again: string }
  | { kind: "loot"; chance: number; miss: string; finds: readonly [Find, ...Find[]]; already?: string };

export type Room = {
  name: string;
  sub?: string;
  subAbove?: boolean;
  desc: string;
  danger: number;
  col: number;
  row: number;
  exits: Partial<Record<Dir, RoomId | FarId>>;
  search?: Search;
};

export const SHEET = "Grassy Field";

export const ROOMS: Record<RoomId, Room> = {
  "029": {
    name: "Guardian Angel",
    sub: "Destroyed Academy",
    desc: "The shattered remains of a once majestic academy now stand, its crumbling walls revealing a labyrinth of broken archways, tattered banners, and fallen stone. In the one courtyard still standing, a tall pillar carries five carved names, and a figure in pale robes waits beside it.",
    danger: 0,
    col: 3,
    row: 1,
    exits: { s: "005" },
  },
  "020": {
    name: "Healing Springs",
    sub: "Mountain Waterfall",
    desc: "You discover a beautiful waterfall cascading into a crystal-clear pool. The water glows with a soft blue light, and you feel rejuvenated just being near it. The water comes down out of the mountains from somewhere very high up; with wings you could follow it.",
    danger: 0,
    col: 2,
    row: 2,
    exits: { e: "005", se: "001", s: "004", nw: "610" },
  },
  "005": {
    name: "Grassy Field North",
    sub: "Blueberry patch",
    desc: "Blueberry bushes grow in this part of the field. To the west you see a waterfall and to the east an odd tent. To the south you see the main crossroads.",
    danger: 0,
    col: 3,
    row: 2,
    exits: { n: "029", e: "021", se: "006", s: "001", sw: "004", w: "020" },
  },
  "021": {
    name: "Pajama Shaman",
    sub: "Shop & Skills",
    desc: "A hooded man has set up a strange tent here with a makeshift shop. He is selling some basic items and also teaching some important skills.",
    danger: 0,
    col: 4,
    row: 2,
    exits: { s: "006", sw: "001", w: "005" },
  },
  "014": {
    name: "Dirt Road West",
    sub: "Path to the beach",
    desc: "You are on a dirt path heading down to the beach.",
    danger: 0,
    col: 1,
    row: 3,
    exits: { e: "004", w: "017" },
  },
  "004": {
    name: "Grassy Field West",
    sub: "Flower Patch",
    desc: "A bright flower patch grows here. You see a cabin to the south and a beach to the west.",
    danger: 0,
    col: 2,
    row: 3,
    exits: { n: "020", ne: "005", e: "001", se: "002", s: "003", w: "014" },
  },
  "001": {
    name: "Grassy Field Crossroads",
    sub: "This is it. The world is yours.",
    subAbove: true,
    desc: "You find yourself standing in the middle of a large, grassy field. The air is warm, and the sky above is bright blue. A sign stands nearby with a golden chest at its base. To the southwest, you see a small, cozy cabin.",
    danger: 0,
    col: 3,
    row: 3,
    exits: { n: "005", ne: "021", e: "006", se: "007", s: "002", sw: "003", w: "004", nw: "020" },
  },
  "006": {
    name: "Grassy Field East",
    sub: "Basic Shop",
    desc: "A Basic Shop is set up here where you can buy and sell items. To the south is a cave and north is a strange tent. To the far east you see a forest.",
    danger: 0,
    col: 4,
    row: 3,
    exits: { n: "021", e: "022", s: "007", sw: "002", w: "001", nw: "005" },
  },
  "022": {
    name: "Dirt Road East",
    sub: "Path to the Forest",
    desc: "You are on a dirt path heading towards the forest. To the west you see the grassy field.",
    danger: 0,
    col: 5,
    row: 3,
    exits: { e: "023", w: "006" },
  },
  "003c": {
    name: "Top of the Dunes",
    sub: "Secret Hatch",
    desc: "You emerge from a narrow tunnel onto the sun-baked crest of a great dune. A weathered wooden hatch sits open behind you, half-buried in drifting sand. The wind carries the cry of seabirds and the faint crash of distant surf. The dunes slope down toward the beach to the northwest and southwest.",
    danger: 0,
    col: 1,
    row: 4,
    exits: { e: "003", sw: "019", nw: "017" },
  },
  "003": {
    name: "Old Man",
    sub: "Wood Cabin",
    desc: "The cabin is warm and cozy. A cooking fire burns here, and the Old Man is rocking in his chair. He insists that you make yourself at home and stay as long as you like, and encourages you to start and complete your first quests here.",
    danger: 0,
    col: 2,
    row: 4,
    exits: { n: "004", ne: "001", e: "002", sw: "013", w: "003c" },
    search: {
      kind: "reveal",
      dir: "w",
      found: "You notice a draft beside the fireplace. Crouching down, you find a narrow opening behind the stones — a tunnel sloping upward into darkness.",
      note: "A tunnel opening is visible beside the fireplace.",
      again: "You search the room again and find nothing new.",
    },
  },
  "002": {
    name: "Grassy Field South",
    sub: "Redberry Patch",
    desc: "The grass starts to get rocky in this area. A redberry bush is here, and consuming its fruit will restore lost health points. An entrance to a cave can be seen to the east, and a cabin is visible to the west. A stone path leads south into rockier ground.",
    danger: 0,
    col: 3,
    row: 4,
    exits: { n: "001", ne: "006", e: "007", s: "026", w: "003", nw: "004" },
  },
  "007": {
    name: "Young Soldier",
    sub: "Weapons Training",
    desc: "Training swords and shields stand ready for use, and a young soldier is here to guide you through your training. A dark cave can be seen to the south. There is a sign here.",
    danger: 0,
    col: 4,
    row: 4,
    exits: { n: "006", s: "008", w: "002", nw: "001" },
    search: {
      kind: "loot",
      chance: 0.5,
      miss: "You search the Cave Entrance and think you see something in the rocks, you should search again.",
      finds: ["You search the Cave Entrance and find a Wooden Necklace!"],
      already: "You find a Wooden Necklace, but you already have one, so you leave it for the next adventurer.",
    },
  },
  "013": {
    name: "Marsh Behind the Cabin",
    sub: "Gator Territory",
    desc: "A gross swampy marsh. You see some gator tracks in the mud.",
    danger: 5,
    col: 1,
    row: 5,
    exits: { ne: "003" },
    search: {
      kind: "loot",
      chance: 0.5,
      miss: "You search the swampy marsh but find nothing.",
      finds: [
        "You search the swampy marsh and find 2 Blueberries!",
        "You search the swampy marsh and find 4 Redberries!",
        "You search the swampy marsh and find 10 bolts!",
        "You search the swampy marsh and find 2 bolts!",
        { text: "You search the swampy marsh and find {n} gold!", min: 10, max: 30 },
        { text: "You search the swampy marsh and find {n} arrows!", min: 2, max: 4 },
        "You search the swampy marsh and find a bitchin' Battle Axe!",
        "You search the swampy marsh and find a Red Potion!",
        "You search the swampy marsh and find a Morning Star!",
        "You search the swampy marsh and find a Long Sword!",
      ],
    },
  },
  "026": {
    name: "Stone Path South",
    desc: "The grass gives way to a worn stone path winding south between weathered boulders. The air grows cooler here, and you can hear the distant flutter of wings to the southwest. Further south, the path narrows toward a heavy stone gate.",
    danger: 0,
    col: 3,
    row: 5,
    exits: { n: "002", s: "027", sw: "028" },
  },
  "008": {
    name: "Spider Cave",
    sub: "Exit",
    subAbove: true,
    desc: "A cramped tunnel connects the cave to the grassy field above. Webs cling to the rocky walls near the entrance, and the air grows stale and cool as you move deeper in.",
    danger: 2,
    col: 4,
    row: 5,
    exits: { n: "007", e: "011", s: "009" },
  },
};

export const FAR: Record<FarId, string> = {
  "009": "Spider Cave",
  "011": "Spider Cave",
  "017": "On the Beach",
  "019": "Sand Crab Nest",
  "023": "Jack's Forest Gate",
  "027": "Dwarf Guard",
  "028": "Bat Cave",
  "610": "Master Trainer",
};

export const START: RoomId = "001";

/** The walk already taken on the first frame: out of the Old Man's cabin, east, then north to the crossroads. */
export const START_TRAIL: readonly { room: RoomId; dir?: Dir }[] = [{ room: "003" }, { room: "002", dir: "e" }, { room: "001", dir: "n" }];
