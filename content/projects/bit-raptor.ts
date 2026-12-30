import type { Project } from "../types";

export const bitRaptor: Project = {
  slug: "bit-raptor",
  name: "Bit Raptor",
  category: "games",
  kind: "Game",
  status: "playable",
  started: 2026,
  line: "A retro vertical scrolling shooter that runs in the browser.",
  hero: "/img/p/bit-raptor.webp",
  mark: "BR",
  tags: ["Shooter", "Canvas", "Browser"],
  facts: [
    { label: "Stack", value: "Plain HTML, canvas and JavaScript" },
    { label: "In the game", value: "3 chapters, 16 missions, 16 bosses" },
    { label: "Looks", value: "4 detail styles, 12 palettes" },
  ],
  body: [
    {
      image: "/img/p/bit-raptor.webp",
      alt: "A boss fight in Bit Raptor: the Dark Prince, an orange eye with a ring of shots around it, over a violet landscape. The Raptor's cyan lance beam runs up through it and its armor bar is nearly empty.",
      caption: "The Dark Prince, the last boss of Chapter One.",
    },
    "Bit Raptor: Shadow Core is an original retro vertical scrolling shooter that runs in the browser. You fly a mission, earn credits for every kill, spend them in the hangar and fly the next one.",
    "The Raptor is an old fuel-burner with a low-bit computer, and it still flies.",
    {
      image: "/img/p/bit-raptor-story.webp",
      alt: "The opening story scene: the Raptor rising in front of an eclipsed sun, over the lines Your Raptor is old. It burns fuel. It starts on the third try.",
      caption: "The opening.",
    },
    { heading: "Sixteen missions, sixteen bosses" },
    "Three chapters are in the game, with sixteen missions between them, and every mission ends in a boss. The story is planned for seven chapters: six Shard Guardians, then the Core. A pilot comes to each chapter with no credits and no upgrades, and builds the ship up again over its missions.",
    {
      image: "/img/p/bit-raptor-chapters.webp",
      alt: "The chapter map: seven chapter boxes joined by lines. Static Dawn is clear, Cold Morning and Neon Desert are open, three are locked, and the Core needs six shards.",
      caption: "The chapter map. Each win opens the next pair.",
    },
    {
      image: "/img/p/bit-raptor-phoenix.webp",
      alt: "A boss fight on gray ash: the Phoenix, an orange firebird, with a row of fire stretched across the screen and the Raptor firing up from below.",
      caption: "The Phoenix, in From the Ashes.",
    },
    { heading: "The hangar" },
    "Between missions the hangar sells upgrades: the Pulse Cannon, five secondary weapons, plating, a cell magnet and nova charges. Each chapter sells three of the five secondaries. Every enemy you meet gets an intel file, and there are 29 of them.",
    {
      image: "/img/p/bit-raptor-armory.webp",
      alt: "The hangar's Armory tab: the Pulse Cannon selected, a table comparing its current level to the next, a price and an Upgrade button.",
      caption: "The armory.",
    },
    {
      image: "/img/p/bit-raptor-intel.webp",
      alt: "The hangar's Intel tab: a list of enemies with the file on the Ogre open, showing its sprite, armor, bounty, weapon and a note on how it behaves.",
      caption: "The intel file on the Ogre.",
    },
    { heading: "One game, many looks" },
    "The game has four detail styles and twelve palettes. Each mission has its own pairing, and you can switch at any time, even in flight.",
    {
      image: "/img/p/bit-raptor-1bit.webp",
      alt: "A boss fight drawn in 1-bit black and white: the Cyclops firing a red eye beam straight down the screen, with the Raptor beside the beam firing back.",
      caption: "1-bit, with one red beam.",
    },
    {
      image: "/img/p/bit-raptor-glow.webp",
      alt: "A boss fight in the glow style with the neon palette: the Fallen Angel over a glowing magenta and blue grid, with ground guns, shots and credit pickups across the screen.",
      caption: "Glow, with the neon palette.",
    },
    { heading: "How it is made" },
    "Plain HTML, canvas and JavaScript, with no build step. The whole game draws on one 320 by 224 canvas. Sprites are drawn in code, so there are no image files. Sound effects are built in code, so there are no sound files.",
    "Every mission has its own song, and missions are scripted to them. In Of Sand and Shadow the waves arrive on the song's bars, the boss settles on the song's biggest hit and attacks on its half bars, and the song ends with the fight.",
    { heading: "On a phone" },
    "A touch device gets an edge-to-edge screen and a deck of buttons: under the screen when the device is upright, either side of it when turned sideways. Sideways gives the bigger picture.",
    {
      image: "/img/p/bit-raptor-phone.webp",
      alt: "Bit Raptor on a phone turned sideways: a flight over ice floes with an enemy exploding, Pause and Swap buttons on the left and Nova on the right.",
      caption: "Sideways on a phone.",
    },
  ],
};
