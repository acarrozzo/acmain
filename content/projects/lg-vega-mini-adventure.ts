import type { Project } from "../types";

export const lgVegaMiniAdventure: Project = {
  slug: "lg-vega-mini-adventure",
  name: "LG Vega Mini Adventure",
  short: "LG Vega Mini",
  category: "games",
  kind: "Game",
  status: "prototype",
  started: 2026,
  line: "A small top-down action RPG in the world of Light Gray.",
  hero: "/img/p/lg-vega-mini.webp",
  mark: "LV",
  tags: ["Action RPG", "16-bit", "Browser"],
  facts: [
    { label: "Stack", value: "Plain ES modules, no build step" },
    { label: "Plays with", value: "Keyboard, phone or game pad" },
  ],
  links: [{ label: "Light Gray RPG", href: "/games/light-gray" }],
  body: [
    {
      image: "/img/p/lg-vega-mini.webp",
      alt: "A boss fight under the ocean: the hero hits the Kraken with a sword, the two dice of the hit show over it, and the boss health bar runs along the bottom of the screen.",
      caption: "The Kraken. The line at the top reads: You hit Kraken 11 - 0 = 11.",
    },
    "A bit of Light Gray RPG. It is a small top-down action RPG in the same world: Room Zero, the Grassy Field, Red Town, the Blue Ocean, the Dark Forest, the Mountains, and the gate to Star City. It retells that road in the style of a 16-bit console game.",
    { heading: "Every hit still shows its dice" },
    "You swing a sword in real time, and every hit still shows its dice. A hit is an attack roll against a block roll, and both numbers appear over the target with the damage under them.",
    {
      image: "/img/p/lg-vega-mini-dice.webp",
      alt: "A fight on the Forest Path in gold evening light. The hero swings an axe at a Wolf, and the attack roll, the block roll and the damage show over the wolf.",
      caption: "You hit Wolf 13 - 4 = 9.",
    },
    {
      image: "/img/p/lg-vega-mini-troll-king.webp",
      alt: "The Dark Forest at dusk: the hero casts Magic Missile, a blue orb, at the Troll King, a crowned troll in a red robe, with the boss health bar along the bottom.",
      caption: "Magic Missile, on its way to the Troll King.",
    },
    { heading: "The same world" },
    "The rooms, people, quests and enemies come from Light Gray RPG, and nothing is shared in code. I am making it as a warm-up to the main game: the same world in a different medium.",
    {
      image: "/img/p/lg-vega-mini-talk.webp",
      alt: "The hero talks to the Old Man outside his wood cabin in the Grassy Field, beside a cooking fire. His speech box begins: Hey! Another Wanderer! I love having you guys around.",
      caption: "The Old Man, at his cabin in the Grassy Field.",
    },
    {
      image: "/img/p/lg-vega-mini-mountains.webp",
      alt: "The Mountains at night, with snow falling. The hero walks into Stone Mountain Base Camp past a gold pillar and a campfire that light the ground around them.",
      caption: "Stone Mountain Base Camp.",
    },
    { heading: "How it is made" },
    "Plain ES modules, with no build step and no dependencies. All art is drawn in code from one palette. All music is written in code and played by a small chip synth. The world is data: rooms, enemies, items, quests and the ending text.",
    "The numbers live in one rules file that runs without a browser, so the tests can check them. They also check the world: every room reachable, every exit with a way back.",
    {
      image: "/img/p/lg-vega-mini-shop.webp",
      alt: "A shop screen in Red Town, Michael's Back Room: a steel sword, bow, staff, shield and armor with their stats and prices, and the player's gold at the top right.",
      caption: "Michael's Back Room, in Red Town.",
      half: true,
    },
    { heading: "Keyboard, phone or game pad" },
    "It plays with a keyboard, the on-screen pad on a phone, or a game pad. The game names its buttons after whatever you are holding, and after the letters on your pad. It saves in your browser and is not tied to a Light Gray RPG account.",
    {
      image: "/img/p/lg-vega-mini-phone-title.webp",
      alt: "The title screen on a phone held upright: the game at the top of the screen and the touch controls under it, a round direction pad and four colored buttons.",
      device: "phone",
      more: [
        { image: "/img/p/lg-vega-mini-phone-field.webp", alt: "On a phone: the hero walks west along the path through the Flower Patch, with the left side of the on-screen direction pad lit." },
        { image: "/img/p/lg-vega-mini-phone-fight.webp", alt: "On a phone: a boss fight with the Gator in the marsh at dusk, the dice of the hit over it and the red A button held down." },
      ],
      caption: "On a phone, with the on-screen pad.",
    },
  ],
};
