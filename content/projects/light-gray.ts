import type { Project } from "../types";

export const lightGray: Project = {
  slug: "light-gray",
  name: "Light Gray RPG",
  short: "Light Gray",
  category: "games",
  kind: "Game",
  status: "playable",
  line: "A turn-based browser RPG I've been building for over a decade, now multiplayer.",
  hero: "/img/p/light-gray.webp",
  card: "/img/p/light-gray-key-art.webp",
  cardFocus: "top",
  gallery: ["/img/p/light-gray-forest.webp"],
  galleryPending: ["Party"],
  tags: ["Turn-based", "Multiplayer", "Browser", "No level cap"],
  version: "v0.1.8",
  blurb:
    "A turn-based browser RPG, twenty years in the making. Room-first exploration, readable combat, guilds, spells, mounts, pets, and a mountain range you can go over.",
  facts: [
    { label: "Stack", value: "Next.js · Socket.IO · Postgres" },
    { label: "Players", value: "Parties of six, live chat" },
  ],
  cta: { label: "Play · not open yet" },
  links: [
    { label: "Light Gray · the original game", href: "/games/light-gray-og" },
    { label: "LG Tactics · the card game", href: "/games/lg-tactics" },
  ],
  body: [
    "Light Gray started as a way to learn PHP and got out of hand: close to a thousand locations, more than fifty quests, guilds, spells, mounts, pets, crafting, an ocean you can go under and a mountain range you can go over. No level cap. Playable on a phone in a waiting room.",
    {
      demo: "lg-rooms",
      caption: "A few rooms from the game, ported as they are. Walk in eight directions and the map draws itself.",
    },
    "The current version is a from-scratch rebuild: Next.js and Socket.IO, server-authoritative, with parties of up to six, live chat and presence. The rule for the rebuild is simple. Keep the game's identity: its gray, restrained look, its readable numbers, its hand-authored weirdness. Replace everything fragile underneath.",
    {
      image: "/img/p/light-gray-crossroads.webp",
      alt: "The Grassy Field Crossroads in the multiplayer game, in three columns: the round direction pad on the left, the room in the middle with a traveler, a sign, a gold chest and items on the ground, and the World Feed on the right.",
      caption: "The Grassy Field Crossroads, with the World Feed on the right.",
    },
    {
      image: "/img/p/light-gray-battle.webp",
      alt: "The battle panel: Evelyn, level 1, against a Rat. The last turn reads 1 - 0 = 1, You attack with your Training Sword, and 1 - 1 = 0, The Rat attacks you for 0.",
      caption: "A battle turn. Every hit still shows its arithmetic.",
    },
    {
      image: "/img/p/light-gray-panels.webp",
      alt: "Three panels side by side. Quests, grouped by place and by who gave them. The character sheet for Evelyn, with one Core Point to spend. The inventory, with a Training Sword and a Training Shield equipped.",
      caption: "Quests, character and inventory.",
      plate: true,
      frame: "bare",
    },
    {
      image: "/img/p/light-gray-map-view.webp",
      alt: "The Grassy Field map in the game: numbered rooms drawn as colored squares, with a yellow dot on the Old Man's Wood Cabin where the player is standing.",
      caption: "The Grassy Field map, with a dot where you are standing.",
    },
    "Public multiplayer play isn't open yet. The world's history, set fifty years before the game begins, is being written as The Book of Pax. A cranky angel is involved.",
  ],
  entries: [
    {
      date: "2026-09-12",
      title: "v0.1.8 on Fly",
      note: "Deploy fix, and buying character points straight from the level-up box.",
      version: "v0.1.8",
    },
    {
      date: "2026-09-11",
      title: "The Mountains are in",
      note: "Four new maps, plus a one-room Star City to seed the next region.",
      version: "v0.1.8",
    },
    {
      date: "2026-09-09",
      title: "Party UI, thinner and clearer",
      note: "Leader and follower states, and a slimmer party bar.",
      version: "v0.1.8",
    },
    {
      date: "2026-09-08",
      title: "Regen, buffs, and one item panel",
      note: "A big consolidation of spell, skill and item displays, plus teleport and retreat rules.",
      version: "v0.1.8",
    },
  ],
};
