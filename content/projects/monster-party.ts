import type { Project } from "../types";

export const monsterParty: Project = {
  slug: "monster-party",
  name: "Monster Party",
  category: "games",
  kind: "Card game",
  status: "live",
  started: 2019,
  line: "A five-suit deck with fifty original monsters that plays every card game you already know.",
  hero: "/img/p/archimedes-monster-party.webp",
  tags: ["Five suits", "Physical", "Kickstarter"],
  facts: [
    { label: "In the box", value: "50 monster cards, 2 jokers, a tuck box" },
    { label: "Suits", value: "Blood, Bones, Crypts, Flames, Skulls" },
  ],
  cta: { label: "Buy on Etsy", href: "https://www.etsy.com/shop/ArchimedesCreations" },
  links: [
    { label: "Kickstarter campaign", href: "https://www.kickstarter.com/projects/archimedesgames/monster-party-playing-cards-five-suit" },
    { label: "Archimedes Games", href: "/games/archimedes-games" },
  ],
  body: [
    {
      image: "/img/p/archimedes-monster-party.webp",
      alt: "Five Monster Party cards fanned on a wooden table: Chupacabra, Ettin, Naga, Phoenix and Medusa, numbered six to ten.",
      caption: "One card from each suit.",
    },
    "Monster Party is a deck of playing cards with five suits instead of four: Blood, Bones, Crypts, Flames and Skulls. Each suit runs from one to ten, and every one of the fifty cards has its own monster. Two jokers and a matching tuck box come with it.",
    {
      image: "/img/p/monster-party-suits.webp",
      alt: "The five suit symbols in a row: a red drop of blood, a green bone, a blue crypt, an orange flame and a purple skull.",
      caption: "Blood, Bones, Crypts, Flames and Skulls.",
      plate: true,
    },
    { heading: "Every game you know" },
    "The deck has no rules of its own. Play Rummy, Poker, Go Fish, Blackjack, any card game you already know. The fifth suit adds a twist to classic strategies.",
    {
      image: "/img/p/monster-party-games.webp",
      alt: "Two example hands. Rummy: three twos with the Gnome on top, beside a run of six to nine in Bones with Loch Ness on top. Poker: sevens over twos, with the Incubus on top.",
      caption: "Three twos and a run of Bones in Rummy. A full house in Poker.",
      plate: true,
    },
    { heading: "Fifty monsters" },
    "Every card is an original illustration. Each monster began as a line sketch and ended as a flat silhouette in the color of its suit.",
    {
      image: "/img/p/monster-party-sketch.webp",
      alt: "A pencil sketch of a manticore beside the finished card: the six of Flames, an orange manticore on black.",
      caption: "The Manticore, from sketch to the six of Flames.",
      plate: true,
    },
    {
      image: "/img/p/monster-party-all-cards.webp",
      alt: "All fifty Monster Party cards in a grid, ten to a row: red, green, blue, orange and purple.",
      caption: "All fifty.",
      plate: true,
    },
    { heading: "The first one" },
    "Monster Party was my first game release, funded on Kickstarter in November 2019. Thank you to everyone who picked up a deck or two.",
    {
      image: "/img/p/monster-party-box.webp",
      alt: "Two Monster Party tuck boxes beside a stacked deck, under a label that reads First Edition.",
      caption: "The first edition.",
      plate: true,
    },
  ],
  entries: [
    {
      date: "2019-11",
      title: "Funded on Kickstarter",
      note: "A five-suit deck with fifty original monsters. The first release.",
      href: "https://www.kickstarter.com/projects/archimedesgames/monster-party-playing-cards-five-suit",
    },
  ],
};
