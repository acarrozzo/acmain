import type { Project } from "../types";

export const lightGrayOg: Project = {
  slug: "light-gray-og",
  name: "Light Gray - OG Single Player",
  short: "LG, the original",
  category: "games",
  kind: "Original game",
  status: "playable",
  line: "The original Light Gray RPG: single player, turn-based, and hand-coded in PHP.",
  hero: "/img/p/light-gray-og-card.webp",
  mark: "LG",
  tags: ["Turn-based", "Single player", "PHP"],
  facts: [
    { label: "Stack", value: "PHP · MySQL" },
    { label: "World", value: "Close to 1,000 locations" },
  ],
  links: [
    { label: "Light Gray RPG · the multiplayer rebuild", href: "/games/light-gray" },
    { label: "LG Tactics · the card game", href: "/games/lg-tactics" },
  ],
  body: [
    {
      image: "/img/p/light-gray-og-battle-desktop.webp",
      alt: "The original Light Gray on a desktop, mid-battle. On the left, the control panel with stats, the round direction pad and action buttons. On the right, Superior versus a Spider, with both health bars and each side's last hit.",
      caption: "A battle turn. You attack for 1, the Spider attacks for 3.",
    },
    "Initially this project started as a way for me to learn PHP, but it quickly evolved into something more. Light Gray is a turn-based roleplaying game where you take the role of a young adventurer in Vega, a distant land brimming with magic.",
    { heading: "A room at a time" },
    "Every location is a room with a name, a few lines of description and buttons for what you can do there. You move with the direction pad, talk to the people you meet, accept their quests and battle in turns. It plays on a phone, a tablet or a desktop.",
    {
      image: "/img/p/light-gray-og-screens-1.webp",
      alt: "Three screens side by side. The Grassy Field Crossroads room above the round direction pad. The Quests panel on the Gold Chest quest. A battle with a Spider where both hits read 3 - 0 = 3.",
      caption: "A room, a quest and a battle. Every hit shows its arithmetic: 3 - 0 = 3.",
      plate: true,
      frame: "bare",
    },
    { heading: "How big it got" },
    "Light Gray has dozens of maps and close to 1,000 unique locations. The main lands are nine maps, and some of them have a whole other map above or below. You can join guilds like the Warriors, Wizards and Rangers, learn spells like Fireball and Meteor, and re-spec your character mid game. There is no level cap.",
    {
      image: "/img/p/light-gray-og-map.webp",
      alt: "The in-game Grassy Field map: numbered rooms drawn as colored squares, from the beach in the west to Jack's Forest Gate in the east, with the Spider Cave below.",
      caption: "The Grassy Field, one of the nine main maps.",
      plate: true,
      half: true,
    },
    {
      image: "/img/p/light-gray-og-screens-2.webp",
      alt: "Three screens side by side. The character sheet for Superior at level 2. The weapons list with a training sword active. The Map of Vega with Grassy Field lit in green.",
      caption: "The character sheet, the weapons list and the Map of Vega.",
      plate: true,
      frame: "bare",
    },
    {
      image: "/img/p/light-gray-og-victory.webp",
      alt: "Victory over the Spider: gold, xp, Training Gloves, a Scorpion Tail and a Basic Shield as loot, above a yellow Level Up box for level 2.",
      caption: "Victory, loot and a level up.",
    },
    {
      image: "/img/p/light-gray-og-devices.webp",
      alt: "An earlier look of the game on a phone and a tablet. The phone shows the Grassy Field Crossroads room on a parchment ground above a round direction pad. The tablet shows the Old Man's wood cabin.",
      caption: "An earlier look, on a phone and a tablet.",
      plate: true,
      frame: "bare",
    },
    { heading: "What came next" },
    "The multiplayer Light Gray RPG is a rebuild of this game. The rooms, items, enemies and quests are ported from it. The code underneath is new.",
  ],
};
