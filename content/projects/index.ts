import type { Project } from "../types";

import { quickframeAi } from "./quickframe-ai";
import { qfMobile } from "./qf-mobile";
import { qfDesignSystem } from "./qf-design-system";
import { enhancePrompt } from "./enhance-prompt";
import { shippedInCode } from "./shipped-in-code";
import { howIWork } from "./how-i-work";
import { quickframeMarketplace } from "./quickframe-marketplace";
import { newsdayCom } from "./newsday-com";
import { newsdayInteractives } from "./newsday-interactives";
import { newsdaytv } from "./newsdaytv";
import { productBuildersPodcast } from "./product-builders-podcast";

import { lightGray } from "./light-gray";
import { coinAndCastle } from "./coin-and-castle";
import { tinyKingdomManager } from "./tiny-kingdom-manager";
import { archimedesGames } from "./archimedes-games";
import { starterBox } from "./starter-box";
import { towerTest } from "./tower-test";
import { bitRaptor } from "./bit-raptor";
import { calmKing } from "./calm-king";
import { lgVegaMiniAdventure } from "./lg-vega-mini-adventure";
import { lightGrayOg } from "./light-gray-og";
import { monsterParty } from "./monster-party";
import { lgTactics } from "./lg-tactics";
import { houseDeck } from "./house-deck";

import { acMusic } from "./ac-music";
import { ss4st } from "./ss4st";
import { bftz } from "./bftz";
import { caravaggiosRevenge } from "./caravaggios-revenge";
import { saintAnthony } from "./saint-anthony";
import { acousticCore } from "./acoustic-core";
import { septimusAdams } from "./septimus-adams";
import { firstHuman } from "./first-human";
import { kids } from "./kids";
import { misc } from "./misc";

/**
 * Every project on the site. To add one: create a file in this folder,
 * import it here. Order does not matter; categories decide display order.
 */
export const projects: Project[] = [
  // Design
  quickframeAi,
  qfMobile,
  qfDesignSystem,
  enhancePrompt,
  shippedInCode,
  howIWork,
  quickframeMarketplace,
  newsdayCom,
  newsdayInteractives,
  newsdaytv,
  productBuildersPodcast,
  // Games
  lightGray,
  coinAndCastle,
  tinyKingdomManager,
  archimedesGames,
  bitRaptor,
  calmKing,
  lgVegaMiniAdventure,
  lightGrayOg,
  monsterParty,
  lgTactics,
  houseDeck,
  starterBox,
  towerTest,
  // Music
  acMusic,
  caravaggiosRevenge,
  saintAnthony,
  septimusAdams,
  acousticCore,
  kids,
  firstHuman,
  misc,
  ss4st,
  bftz,
];

const slugs = new Set<string>();
for (const p of projects) {
  if (slugs.has(p.slug)) throw new Error(`Duplicate project slug: ${p.slug}`);
  slugs.add(p.slug);
}
