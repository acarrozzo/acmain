"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";

/**
 * What sits under the page. Two layers fixed to the window, one behind the
 * top half and one behind the bottom half, both covered by the page slab
 * (`.page-slab` in app/globals.css). Where pages bounce (Mac trackpads,
 * iPhones), pulling past the top or the bottom slides the slab away and the
 * layer behind that edge shows for a moment. Nothing here listens to
 * scrolling; the bounce is the browser's own. Where pages don't bounce
 * (Windows, Android) the layers are never seen.
 *
 * <html data-under> picks the layer; `site.under` in content/site.ts sets it:
 *   overworld  a pixel map above the page, a cave floor below it with
 *              crystals in the theme's accent. Drawn here, on two canvases.
 *   sky        the photos named in `site.underSky`. Set in app/home.css.
 *   off        nothing; the window's paper color shows.
 *
 * The layers are filled in after the page has loaded, so they never compete
 * with first paint.
 */

type End = "top" | "bottom";
type Draw = (ax: number, ay: number, color: string, w?: number, h?: number) => void;

/* ---- stable randomness: a tile draws the same way at every window size ---- */
function hash(x: number, y: number, seed: number): number {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(seed | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Smooth value noise, 0..1, one lattice point every `cell` tiles. */
function noise(col: number, row: number, seed: number, cell = 4): number {
  const x = col / cell, y = row / cell, x0 = Math.floor(x), y0 = Math.floor(y);
  const ease = (t: number) => t * t * (3 - 2 * t), fx = ease(x - x0), fy = ease(y - y0);
  const v = (i: number, j: number) => hash(i, j, seed) / 4294967296;
  const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * fx;
  const b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * fx;
  return a + (b - a) * fy;
}

/** Any CSS color as [r, g, b], so the accent can be lightened and darkened whatever format a theme uses. */
function toRgb(color: string): [number, number, number] {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const x = c.getContext("2d", { willReadFrequently: true });
  if (!x) return [124, 196, 245];
  x.fillStyle = "#7cc4f5";
  x.fillStyle = color;
  x.fillRect(0, 0, 1, 1);
  const d = x.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}
const toward = (c: [number, number, number], to: number, t: number) => `rgb(${c.map((v) => Math.round(v + (to - v) * t)).join(",")})`;

const TILE = 8; // art pixels per tile
const LAND = {
  dark: { water: "#24508f", water2: "#3f73b5", sand: "#a8935f", grass: "#3c7a36", grass2: "#2f652b", tree: "#1d5128", tree2: "#2c6b35", trunk: "#4a3019", path: "#8f7244", path2: "#7a603a", f1: "#c9a93a", f2: "#b85574", bridge: "#6b4a2a", bridge2: "#4f361e" },
  light: { water: "#3d7fd6", water2: "#76aef0", sand: "#e8d59c", grass: "#62b151", grass2: "#4f9a42", tree: "#2e7a3b", tree2: "#46a052", trunk: "#6e4a2a", path: "#cfa86a", path2: "#b98f55", f1: "#f4d14a", f2: "#ee6f92", bridge: "#9a6b3c", bridge2: "#7a522c" },
};
const TREE = ["..XXXX..", ".XXHXXX.", "XXHXXXXX", "XXXXXXHX", "XXXXXXXX", ".XXXXXX.", "...TT...", "...TT..."];
const CRYSTAL = ["...C....", "..CHC...", "..CHCC..", ".CCHCCC.", ".CLCCLC.", "..LLLL.."];

function stamp(px: Draw, pattern: string[], colors: Record<string, string>, dy = 0) {
  pattern.forEach((line, j) => [...line].forEach((ch, i) => { if (colors[ch]) px(i, j + dy, colors[ch]); }));
}

/**
 * Draws one layer. The canvas holds one canvas pixel per art pixel and CSS
 * scales it up by a whole number (`image-rendering: pixelated`), so the
 * pixels stay square and sharp and the canvas stays small. Rows count from
 * the layer's own edge of the window (the top edge for the map, the bottom
 * edge for the cave), since that edge is what a pull shows first.
 */
function paintOverworld(cv: HTMLCanvasElement, end: End, dark: boolean, accent: string) {
  const box = cv.parentElement?.getBoundingClientRect();
  if (!box || box.width < 2 || box.height < 2) return;
  const scale = Math.max(2, Math.round(4 * Math.max(0.34, Math.min(1, box.width / 1000)))); // screen pixels per art pixel
  const cols = Math.ceil(box.width / (TILE * scale)), rows = Math.ceil(box.height / (TILE * scale));
  const key = `${cols}x${rows}x${scale}|${dark}|${accent}`;
  if (cv.dataset.key === key) return;
  cv.width = cols * TILE;
  cv.height = rows * TILE;
  cv.style.width = `${cols * TILE * scale}px`;
  cv.style.height = `${rows * TILE * scale}px`;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  cv.dataset.key = key;

  if (end === "top") {
    const C = dark ? LAND.dark : LAND.light;
    // The path wanders a few rows under the top edge; where it changes row it fills the step, so it never breaks.
    const pathRow = (c: number) => Math.round(3 + Math.sin(c * 0.23) * 1.6);
    const onPath = (c: number, d: number) => d >= Math.min(pathRow(c), pathRow(c - 1)) && d <= Math.max(pathRow(c), pathRow(c - 1));
    for (let d = 0; d < rows; d++) for (let c = 0; c < cols; c++) {
      const x = c * TILE, y = d * TILE, v = noise(c, d, 7), r = rng(hash(c, d, 11));
      const px: Draw = (ax, ay, color, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x + ax, y + ay, w, h); };
      let t = v < 0.34 ? "water" : v < 0.39 ? "sand" : v > 0.66 ? "tree" : "grass";
      if (onPath(c, d)) t = t === "water" ? "bridge" : "path";
      if (t === "water") { px(0, 0, C.water, TILE, TILE); if (r() < 0.7) px((r() * 5) | 0, (r() * 8) | 0, C.water2, 3, 1); }
      else if (t === "sand") { px(0, 0, C.sand, TILE, TILE); px((r() * 8) | 0, (r() * 8) | 0, C.path2); }
      else if (t === "path") { px(0, 0, C.path, TILE, TILE); px((r() * 8) | 0, (r() * 8) | 0, C.path2); px((r() * 8) | 0, (r() * 8) | 0, C.path2); }
      else if (t === "bridge") { px(0, 0, C.bridge, TILE, TILE); for (let i = 1; i < 8; i += 2) px(i, 0, C.bridge2, 1, 8); }
      else {
        px(0, 0, C.grass, TILE, TILE);
        for (let i = 0; i < 3; i++) px((r() * 8) | 0, (r() * 7) | 0, C.grass2, 1, 2);
        if (t === "tree") stamp(px, TREE, { X: C.tree, H: C.tree2, T: C.trunk });
        else if (r() < 0.07) px((r() * 7) | 0, (r() * 7) | 0, r() < 0.5 ? C.f1 : C.f2);
      }
    }
  } else {
    const a = toRgb(accent), hi = toward(a, 255, 0.55), lo = toward(a, 0, 0.35), mid = toward(a, 0, 0);
    for (let d = 0; d < rows; d++) for (let c = 0; c < cols; c++) {
      const x = c * TILE, y = (rows - 1 - d) * TILE, v = noise(c, d, 3), r = rng(hash(c, d, 29));
      const px: Draw = (ax, ay, color, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x + ax, y + ay, w, h); };
      if (v > 0.64) {
        const brick = (d % 2) * 4;
        px(0, 0, "#24262b", TILE, TILE); px(0, 0, "#4a4f59", 8, 1); px(0, 4, "#1c1e22", 8, 1);
        px(brick, 1, "#1c1e22", 1, 3); px(brick + 4 > 7 ? 0 : brick + 4, 5, "#1c1e22", 1, 3);
      } else {
        px(0, 0, (c + d) % 2 ? "#3b3f47" : "#383c44", TILE, TILE);
        if (r() < 0.5) px((r() * 6) | 0, (r() * 8) | 0, "#2c2e33", 2, 1);
        if (r() < 0.05) stamp(px, CRYSTAL, { C: mid, H: hi, L: lo }, 1);
      }
    }
  }
}

const photos = (p: { dark: string; light: string }) => ({ "--u-dark": `url("${p.dark}")`, "--u-light": `url("${p.light}")` }) as React.CSSProperties;

/** Mounted once, first in <body>, by the root layout. */
export function UnderPage() {
  const top = useRef<HTMLCanvasElement>(null);
  const bottom = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let frame = 0, timer = 0;
    const paint = () => {
      if (root.dataset.under !== "overworld") return;
      const dark = root.classList.contains("dark");
      const accent = getComputedStyle(root).getPropertyValue("--accent").trim() || "#7cc4f5";
      if (top.current) paintOverworld(top.current, "top", dark, accent);
      if (bottom.current) paintOverworld(bottom.current, "bottom", dark, accent);
    };
    const soon = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(paint); };
    const onResize = () => { clearTimeout(timer); timer = window.setTimeout(paint, 120); };
    // A theme or mode change, or a switch of layer, repaints.
    const watcher = new MutationObserver(soon);
    const start = () => {
      root.dataset.underReady = "";
      paint();
      watcher.observe(root, { attributes: true, attributeFilter: ["class", "data-t", "data-under"] });
      window.addEventListener("resize", onResize);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      window.removeEventListener("resize", onResize);
      watcher.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      <div className="under under-top" aria-hidden="true" style={photos(site.underSky.top)}><canvas ref={top} /></div>
      <div className="under under-bot" aria-hidden="true" style={photos(site.underSky.bottom)}><canvas ref={bottom} /></div>
    </>
  );
}
