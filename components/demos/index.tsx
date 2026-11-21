"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { Demo, DemoId } from "@/content/types";
import "./demo.css";

/** Each piece loads on its own, so a page only ships the demo it shows. */
const DEMOS: Record<DemoId, ComponentType> = {
  "timeline-zoom": dynamic(() => import("./TimelineZoom").then((m) => m.TimelineZoom)),
  "card-hovers": dynamic(() => import("./CardHovers").then((m) => m.CardHovers)),
  "enhance-prompt": dynamic(() => import("./EnhancePrompt").then((m) => m.EnhancePrompt)),
  "rulebook-phone": dynamic(() => import("./RulebookPhone").then((m) => m.RulebookPhone)),
  "parity-check": dynamic(() => import("./ParityCheck").then((m) => m.ParityCheck)),
  "module-homepage": dynamic(() => import("./ModuleHomepage").then((m) => m.ModuleHomepage)),
  "marketplace-run": dynamic(() => import("./MarketplaceRun").then((m) => m.MarketplaceRun)),
  "two-feeds": dynamic(() => import("./TwoFeeds").then((m) => m.TwoFeeds)),
  "board-rules": dynamic(() => import("./Workshop").then((m) => m.BoardRules)),
  "note-cleanup": dynamic(() => import("./Workshop").then((m) => m.NoteCleanup)),
  "morning-board": dynamic(() => import("./Workshop").then((m) => m.MorningBoard)),
  "lg-rooms": dynamic(() => import("./LgRooms").then((m) => m.LgRooms)),
};

/** A working piece in a story, on the same stage as a figure. */
export function DemoBlock({ d, lead }: { d: Demo; lead?: boolean }) {
  const Piece = DEMOS[d.demo];
  return (
    <figure className={lead ? "fig fig-lead demo-fig" : "fig demo-fig"}>
      <div className="stage">
        <Piece />
      </div>
      {d.caption && <figcaption>{d.caption}</figcaption>}
    </figure>
  );
}
