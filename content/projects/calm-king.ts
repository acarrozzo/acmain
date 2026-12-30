import type { Project } from "../types";

export const calmKing: Project = {
  slug: "calm-king",
  name: "Calm King",
  category: "games",
  kind: "Game",
  status: "playable",
  started: 2026,
  line: "A turn-based balance puzzle played on a maze that is balanced on a pivot.",
  hero: "/img/p/calm-king.webp",
  mark: "CK",
  tags: ["Puzzle", "Turn-based", "Browser"],
  facts: [
    { label: "Levels", value: "50 handcrafted, in five chapters" },
    { label: "Stack", value: "Plain HTML, CSS and JavaScript" },
    { label: "Sound", value: "Synthesised, no audio files" },
  ],
  body: [
    {
      image: "/img/p/calm-king.webp",
      alt: "A Calm King board leaning to one side on its pivot: the King beside a strip of ice, a marble and a barrel sharing a cradle in the corner, and a stone and an iron weight in the bottom corridor.",
      caption: "Level 13, The King's Long Walk.",
    },
    "Guide the King to the gate. Every piece on the board, the King included, has weight, and every weight pulls on the frame according to how far it sits from the center. Move anything and the whole kingdom leans. Lean too far and it goes over.",
    { heading: "Weight times distance" },
    "Balance is the sum of each piece's weight times its distance from the pivot column. Each level has a capacity, and when the board reaches it, it tips. A light barrel out at the rim holds as much as a heavy statue near the middle. The meter reads Steady, Leaning, Careful and Critical before that happens.",
    {
      image: "/img/p/calm-king-critical.webp",
      alt: "Level 8, Back Before Forward: the King has pushed a stone out to the rim and the board leans hard to one side. The meter at the top reads Critical and a note under the board says The frame is groaning.",
      caption: "Critical. The frame is groaning.",
    },
    {
      image: "/img/p/calm-king-tipped.webp",
      alt: "Level 7, The Push, after a stone went too far: the board has gone over on its pivot and the pieces have toppled toward the low side.",
      caption: "Too far.",
      half: true,
    },
    { heading: "Any piece can move" },
    "A turn is one piece moving one tile, and you may move any movable piece, not just the King. Walk into a piece and it gets shoved along, and so does anything behind it. Later levels add cradles that hold more than one piece, marbles that roll once the board leans hard, ice, one-way ledges, fragile floor, pressure plates, and locked blocks with one key each.",
    {
      image: "/img/p/calm-king-ice.webp",
      alt: "Level 13: the King stands on a strip of ice in the middle of the board while the meter reads Steady, under the hint Ice holds nothing. Whatever stands on it travels downhill with the board.",
      caption: "Ice only holds while the meter reads Steady.",
    },
    "Later still, the King stops travelling alone. The Queen weighs 1 against the King's 2, and both of them have to be standing at the gate before it counts.",
    {
      image: "/img/p/calm-king-queen.webp",
      alt: "Level 41, The Queen, at the moment it is solved: the King and the Queen stand together in the gate with a heart above them.",
      caption: "Level 41, solved.",
    },
    { heading: "Nothing is random" },
    "Nothing is timed and nothing is random. Undo reverses a whole turn. Every level is brute-forced before it ships, so the three-crown target on each one is the proven optimum.",
    {
      image: "/img/p/calm-king-levels.webp",
      alt: "The level select, titled The Kingdom: two chapters of level cards, each showing its crowns, best move count and time.",
      caption: "The Kingdom, chapter by chapter.",
      half: true,
    },
    { heading: "How it is made" },
    "Plain HTML, CSS and JavaScript with no build step. The board is drawn and tilted in CSS, and the sound is synthesised. The rules engine has no DOM dependency, which is what lets the level tools run it in Node.",
    {
      image: "/img/p/calm-king-marble.webp",
      alt: "Level 44, The Long Slide, on the Marble board: pale tiles, a strip of ice across the middle, an iron weight on a pressure plate beside the Queen, and the King at the lower left.",
      caption: "The Marble board, one of five.",
    },
    {
      image: "/img/p/calm-king-phone-controls.webp",
      alt: "Level 3 on a phone: the board above and the on-screen controls below it, with undo and restart at the left, a direction pad in the middle and previous and next piece at the right.",
      device: "phone",
      more: [
        { image: "/img/p/calm-king-phone-critical.webp", alt: "Level 7 on a phone: the board leans, the meter reads Critical and a note says The frame is groaning." },
        { image: "/img/p/calm-king-phone-ink.webp", alt: "Level 11 on a phone with the Ink board and the Token pieces: the King and an iron weight drawn as medallions and the marble as a glass ball." },
      ],
      caption: "On a phone, with the on-screen pad.",
    },
  ],
};
