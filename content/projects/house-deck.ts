import type { Project } from "../types";

export const houseDeck: Project = {
  slug: "house-deck",
  name: "House Deck",
  category: "games",
  kind: "Card deck",
  status: "live",
  started: 2022,
  line: "An everyday deck of playing cards, designed entirely from scratch.",
  hero: "/img/p/archimedes-house-deck.webp",
  tags: ["Playing cards", "Physical", "Kickstarter"],
  facts: [
    { label: "In the box", value: "52 cards and 2 jokers, poker size" },
    { label: "Stock", value: "310gsm linen finish, 100% recycled" },
  ],
  cta: { label: "Buy on Etsy", href: "https://www.etsy.com/shop/ArchimedesCreations" },
  links: [
    { label: "Kickstarter campaign", href: "https://www.kickstarter.com/projects/archimedesgames/new-york-house-deck" },
    { label: "Archimedes Games", href: "/games/archimedes-games" },
  ],
  body: [
    {
      image: "/img/p/archimedes-house-deck.webp",
      alt: "The House Deck tuck box, close up: a posterized portrait in red and white on gray-blue, above the words Classic House Deck, Everyday Playing Cards.",
    },
    "The New York House Deck is the everyday deck: a standard 52 cards and two jokers. The numbers and suits are clean and easy to read, and the face cards are drawn in a three-color posterized style.",
    {
      image: "/img/p/house-deck-faces.webp",
      alt: "A jack, queen and king of hearts and an ace, fanned on a wooden table. Each face card is a posterized portrait in red, gray-blue and white.",
      caption: "Jack, queen and king of hearts.",
    },
    {
      image: "/img/p/house-deck-aces.webp",
      alt: "Four aces fanned on a wooden table, the ace of hearts on top with its heart drawn from overlapping circles.",
      caption: "The aces.",
      half: true,
    },
    { heading: "The details" },
    "The cards are 310gsm stock with a linen finish, 100% recycled. The back puts the four suits inside one circle, and the two jokers are a matched pair.",
    {
      image: "/img/p/house-deck-back.webp",
      alt: "The card back, close up: a diamond, a spade, a club and a heart in the four quarters of a circle, in red and gray-blue.",
      caption: "The back.",
      half: true,
    },
    {
      image: "/img/p/house-deck-jokers.webp",
      alt: "Two jokers on a wooden table beside the deck: one portrait in red, one in gray-blue, each with stars.",
      caption: "The jokers.",
    },
    { heading: "The third deck" },
    "The House Deck was my third card project, and the final one, at least for a while. It was funded on Kickstarter in the summer of 2022.",
    {
      image: "/img/p/house-deck-royal-flush.webp",
      alt: "A hand holding a royal flush in spades from the House Deck, with green leaves out of focus behind it.",
      caption: "A royal flush in spades.",
    },
  ],
  entries: [
    {
      date: "2022-07",
      title: "Funded on Kickstarter",
      note: "A classic 52-card deck with groovy illustrations.",
      href: "https://www.kickstarter.com/projects/archimedesgames/new-york-house-deck",
    },
  ],
};
