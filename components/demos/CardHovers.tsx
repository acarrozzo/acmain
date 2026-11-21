"use client";

import { useState } from "react";
import { Panel, Seg, useReducedMotion } from "./kit";
import "./card-hovers.css";

/**
 * Six stand-in cards from the places QuickFrame AI shows cards. Before: each
 * hovers its own way. After: one treatment, 240 ms on one easing curve, the
 * same on keyboard focus. Show hover forces the hovered state for touch screens.
 */

type Mode = "before" | "after";
type Old = "brighten" | "zoom" | "border" | "none" | "underline" | "shadow";
type Card = { id: string; where: string; title: string; action: string; old: Old };

const CARDS: Card[] = [
  { id: "explore", where: "Explore", title: "Slow product reveal", action: "Use style", old: "brighten" },
  { id: "recent", where: "Project · Recent", title: "Spring sale, 15 s", action: "Open project", old: "zoom" },
  { id: "workspace", where: "Project · Workspace", title: "Holiday cutdown", action: "Open project", old: "border" },
  { id: "shared", where: "Project · Shared", title: "Launch teaser v2", action: "Open project", old: "none" },
  { id: "brand", where: "Brand", title: "Harbor & Pine", action: "Open brand", old: "underline" },
  { id: "asset", where: "Asset", title: "Kitchen b-roll", action: "Preview asset", old: "shadow" },
];

const NOTE = {
  before: "Six cards, six hovers: one brightens, one scales a lot, one gets a border, one does nothing, one underlines its title, one gets a hard shadow.",
  after: "One hover for all six: the card rises, scales, casts a shadow, glows along the bottom and shows what a click does. 240 ms, one curve, the same on focus.",
  still: "One hover for all six. Reduced motion is on, so nothing moves; the shadow, glow and pill still appear.",
};

export function CardHovers() {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>("before");
  const [force, setForce] = useState(false);

  const cls = ["ch", mode === "after" ? "ch-a" : "ch-b", force ? "ch-force" : ""].filter(Boolean).join(" ");

  const note = mode === "before" ? NOTE.before : reduce ? NOTE.still : NOTE.after;

  return (
    <Panel className={cls} hint={mode === "after" ? "240 ms, one easing curve" : "Stand-in cards"}>
      <div className="demo-bar">
        <Seg
          label="Card hovers"
          value={mode}
          onChange={setMode}
          options={[
            { value: "before", label: "Before" },
            { value: "after", label: "After" },
          ]}
        />
        <button type="button" className="demo-btn ch-tog" aria-pressed={force} onClick={() => setForce((v) => !v)}>
          <span className="ch-box" aria-hidden="true" />
          Show hover
        </button>
      </div>
      <div className="ch-grid">
        {CARDS.map((c) => (
          <button key={c.id} type="button" className="ch-card" data-old={c.old}>
            <span className="ch-thumb" data-k={c.id}>
              <span className="ch-pill">{c.action}</span>
            </span>
            <span className="ch-meta">
              <span className="ch-where">{c.where}</span>
              <span className="ch-title">{c.title}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="demo-note" aria-live="polite">
        {note}
      </p>
    </Panel>
  );
}
