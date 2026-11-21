"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Panel, Seg, useThemeVersion } from "./kit";
import "./timeline-zoom.css";

/**
 * The QuickFrame AI timeline zoom, before and after the fix, as a simplified
 * model. Before: the closest view was 40% of the project's length and only the
 * first two thirds of the slider did anything. After: the closest view is two
 * seconds whatever the length, and the ruler picks its own spacing. The 50 px
 * and 1,200 px figures for a two-second clip match the fix's own description.
 */

type Mode = "before" | "after";
type Len = "5" | "30" | "120" | "300";

const REF = 1200; // px: the timeline width those figures assume
const SHARE = 0.4;
const CLOSE = 2;
const CLIP = 2;
const DURS = [3, 4.5, 2.5, 6, 3.5, 5];
const NICE = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300];

function windowFor(mode: Mode, L: number, z: number): number {
  if (mode === "before") {
    const used = Math.min(z / (2 / 3), 1);
    return L * (1 - (1 - SHARE) * used);
  }
  const m = Math.min(CLOSE, L);
  return L * Math.pow(m / L, z);
}

function clipsFor(L: number) {
  const c = L / 2;
  const out = [{ s: c - CLIP / 2, e: c + CLIP / 2, hl: true }];
  let x = c - CLIP / 2;
  let i = 0;
  while (x > 0) {
    const d = DURS[i++ % DURS.length] ?? 3;
    out.push({ s: Math.max(0, x - d), e: x, hl: false });
    x -= d;
  }
  x = c + CLIP / 2;
  i = 3;
  while (x < L) {
    const d = DURS[i++ % DURS.length] ?? 3;
    out.push({ s: x, e: Math.min(L, x + d), hl: false });
    x += d;
  }
  return out;
}

const clock = (t: number) => {
  const total = Math.round(t);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};
const tickLabel = (t: number, step: number) => (step < 1 ? `${t.toFixed(1)}s` : clock(t));
const span = (t: number) => (t < 60 ? `${t < 10 ? t.toFixed(1) : Math.round(t)} s` : clock(t));

export function TimelineZoom() {
  const [mode, setMode] = useState<Mode>("before");
  const [len, setLen] = useState<Len>("120");
  const [zoom, setZoom] = useState(1000);
  const theme = useThemeVersion();
  const cv = useRef<HTMLCanvasElement>(null);

  const L = Number(len);
  const z = zoom / 1000;
  const V = windowFor(mode, L, z);
  const px = Math.round((CLIP / V) * REF);
  const dead = mode === "before" && z > 2 / 3;

  const draw = useCallback(() => {
    const canvas = cv.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const g = canvas.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    const css = getComputedStyle(canvas);
    const col = (n: string) => css.getPropertyValue(n).trim();
    const mono = col("--font-mono") || "ui-monospace, monospace";
    const sans = col("--font-display") || "Georgia, serif";
    const s0 = Math.min(Math.max(L / 2 - V / 2, 0), L - V);
    const pps = w / V;
    const X = (t: number) => (t - s0) * pps;
    const rulerH = 30;

    let major: number;
    let minor: number;
    if (mode === "before") {
      major = 5;
      minor = 1;
    } else {
      major = NICE.find((n) => n * pps >= 72) ?? 300;
      minor = major / 5;
    }

    g.strokeStyle = col("--line-strong");
    g.lineWidth = 1;
    if (minor * pps >= 1.5) {
      g.beginPath();
      for (let k = Math.ceil(s0 / minor); k * minor <= s0 + V + 1e-9; k++) {
        const x = Math.round(X(k * minor)) + 0.5;
        g.moveTo(x, rulerH - 6);
        g.lineTo(x, rulerH);
      }
      g.stroke();
    }
    g.font = `400 10.5px ${mono}`;
    g.fillStyle = col("--muted");
    g.textBaseline = "top";
    g.beginPath();
    for (let k = Math.ceil(s0 / major); k * major <= s0 + V + 1e-9; k++) {
      const t = k * major;
      const x = Math.round(X(t)) + 0.5;
      g.moveTo(x, rulerH - 13);
      g.lineTo(x, rulerH);
      g.fillText(tickLabel(t, major), x + 4, 7);
    }
    g.stroke();
    g.strokeStyle = col("--line");
    g.beginPath();
    g.moveTo(0, rulerH + 0.5);
    g.lineTo(w, rulerH + 0.5);
    g.stroke();

    const top = rulerH + 14;
    const bh = h - top - 14;
    for (const c of clipsFor(L)) {
      const x1 = X(c.s) + 1;
      const x2 = X(c.e) - 1;
      if (x2 < 0 || x1 > w || x2 - x1 < 0.5) continue;
      g.beginPath();
      g.roundRect(x1, top, x2 - x1, bh, 4);
      if (c.hl) {
        g.fillStyle = col("--accent");
        g.fill();
        if (x2 - x1 > 30) {
          g.fillStyle = col("--accent-ink");
          g.font = `500 12px ${sans}`;
          g.textBaseline = "middle";
          g.fillText("2 s", Math.max(x1, 0) + 8, top + bh / 2);
        }
      } else {
        g.fillStyle = col("--surface-3");
        g.fill();
        g.strokeStyle = col("--line-strong");
        g.stroke();
      }
    }
  }, [mode, L, V]);

  useEffect(() => {
    draw();
  }, [draw, theme]);

  useEffect(() => {
    const canvas = cv.current;
    if (!canvas || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => draw());
    ro.observe(canvas);
    document.fonts?.ready.then(() => draw());
    return () => ro.disconnect();
  }, [draw]);

  return (
    <Panel className="tz" hint="A simplified model of the shipped logic">
      <div className="demo-bar">
        <Seg
          label="Zoom logic"
          value={mode}
          onChange={setMode}
          options={[
            { value: "before", label: "Before the fix" },
            { value: "after", label: "After" },
          ]}
        />
        <Seg
          label="Project length"
          value={len}
          onChange={setLen}
          options={[
            { value: "5", label: "5 s" },
            { value: "30", label: "30 s" },
            { value: "120", label: "2 min" },
            { value: "300", label: "5 min" },
          ]}
        />
      </div>
      <canvas ref={cv} className="tz-cv" role="img" aria-label={`Timeline of a ${clock(L)} project zoomed to show ${span(V)}. The highlighted two-second clip is ${px} pixels wide on a 1,200 pixel timeline.`} />
      <div className="tz-zoom">
        <label htmlFor="tz-zoom">Zoom</label>
        <input id="tz-zoom" type="range" min={0} max={1000} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
        <div className={mode === "before" ? "tz-zone" : "tz-zone tz-zone-ok"} aria-hidden="true">
          <span className="tz-ok" />
          <span className="tz-dead">does nothing</span>
        </div>
      </div>
      <div className="tz-out" aria-live="polite">
        <div className="tz-big">
          {px.toLocaleString("en-US")}
          <small>px</small>
        </div>
        <p>
          The two-second clip, on a 1,200 px timeline. Showing {span(V)} of {clock(L)}.
          {dead && <span className="tz-warn"> Past two thirds, the slider does nothing.</span>}
        </p>
      </div>
    </Panel>
  );
}
