import type { Project } from "../types";

export const lgTactics: Project = {
  slug: "lg-tactics",
  name: "LG Tactics",
  category: "games",
  kind: "Card game",
  status: "live",
  started: 2020,
  line: "A strategy-lite battle card game and a quiet introduction to the Light Gray story.",
  hero: "/img/p/lg-tactics.webp",
  tags: ["Strategy", "Physical", "Kickstarter"],
  facts: [
    { label: "Players", value: "1 to 5" },
    { label: "Time", value: "About 15 minutes per person" },
    { label: "In the box", value: "72 cards and a rule book" },
  ],
  cta: { label: "Buy on Etsy", href: "https://www.etsy.com/shop/ArchimedesCreations" },
  links: [
    { label: "Kickstarter campaign", href: "https://www.kickstarter.com/projects/archimedesgames/lg-tactics-strategy-card-game" },
    { label: "Light Gray RPG", href: "/games/light-gray" },
  ],
  body: [
    {
      image: "/img/p/lg-tactics.webp",
      alt: "A hand holding the LG Tactics box: black, with an axeman in red, an archer in green and a mage in blue under the title.",
    },
    "With this game I challenged myself to remove the layers of intricate mechanics I normally end up creating in card games. It is an ultra simplified take on the collectible card game, and a subtle introduction to the story of the Light Gray series.",
    { heading: "Recruit, deploy, attack" },
    "On your turn you pick up three cards, play up to three onto the battlefield, and attack with up to three that were already there. When two cards battle, the lower number is discarded. If they match, both are.",
    "To win a round, get cards of one color onto the battlefield that add up to 11 or more. The first player to win three rounds wins the game.",
    {
      image: "/img/p/lg-tactics-hand.webp",
      alt: "Hand Example 1 from the rules: six cards on a wooden table. Axeman, Beastmaster, Alpha Scorpion and Dragon in red, Archer in green and Mage Ultima in blue, with three lines of advice printed below.",
      caption: "A hand from the rules. Beastmaster, Alpha Scorpion and Dragon are eight points in one turn. Or you save the Dragon for later.",
      plate: true,
    },
    { heading: "The cards" },
    "The deck is 72 cards in three colors: red, green and blue. A card has one number, its power, and a character drawn as a silhouette. Some of the stronger cards have a deploy requirement, which means another card has to be on the battlefield first.",
    {
      image: "/img/p/lg-tactics-anatomy.webp",
      alt: "Anatomy of a card, part one: the green Archer card with labels pointing to its power number, its name and its color.",
      caption: "Power, name and color. Each color also has its own icon.",
      plate: true,
      half: true,
    },
    {
      image: "/img/p/lg-tactics-sketch.webp",
      alt: "A line drawing of an archer drawing a bow, beside the finished green Archer card with the same figure as a flat silhouette.",
      caption: "The Archer, from drawing to card.",
      plate: true,
    },
    {
      image: "/img/p/lg-tactics-all-cards.webp",
      alt: "The LG Tactics game cards laid out in a grid on a wooden table under the words 70 Game Cards: columns of red, green and blue.",
      caption: "The game cards, by color.",
      plate: true,
      half: true,
    },
    {
      image: "/img/p/lg-tactics-table.webp",
      alt: "LG Tactics cards laid out on a dark table: Mercenary and Knight in red, Mage Ultima, Legion and Battlemage in blue, Commander in green, with the deck behind them.",
      caption: "A battlefield mid-game.",
    },
    { heading: "Ways to play" },
    "It plays one against one, around a table of up to five, or solo. In the solo game the third card you pick up each turn is an attack against you, and you build as many same-color stacks of 11 as you can before the deck runs out. Nine is the most you can make.",
    "LG Tactics was funded on Kickstarter in September 2020.",
  ],
  entries: [
    {
      date: "2020-09",
      title: "Funded on Kickstarter",
      note: "A strategy-lite battle card game.",
      href: "https://www.kickstarter.com/projects/archimedesgames/lg-tactics-strategy-card-game",
    },
  ],
};
