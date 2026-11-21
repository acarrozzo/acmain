"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { Panel, Seg, useReducedMotion, useThemeVersion } from "./kit";
import "./two-feeds.css";

/**
 * The Fighter & The Father as a working model: two feeds of one story on one
 * clock. The frames are stand-ins drawn here, not the film, and each frame is a
 * function of its clock, so a paused feed holds still. "Two videos" is a
 * comparison made for this page: two ordinary players, each with its own clock.
 */

type Feed = 0 | 1;
type Mode = "sync" | "solo";
type Frames = [number, number];
type RGB = [number, number, number];
type Palette = { screen: RGB; on: RGB; a: RGB; b: RGB; dim: RGB; grain: HTMLCanvasElement };
type Ctx = CanvasRenderingContext2D;

const FPS = 24;
const LEN = 360;
const END = LEN * FPS;
const START = 134 * FPS;
const NAMES = ["The Fighter", "The Father"] as const;
const LOOKS = ["hard light and drifting streaks", "soft haze and slow circles of light"] as const;
const CHAPTERS = ["Morning", "Training", "Home", "Travel", "Fight week", "Night"];
const CH = LEN / CHAPTERS.length;
const TILE = 128;
const CUT = 0.35;

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (f: number) => {
  const s = Math.floor(f / FPS);
  return `${Math.floor(s / 60)}:${pad(s % 60)}`;
};
const chapterOf = (f: number) => Math.min(CHAPTERS.length - 1, Math.floor(f / FPS / CH));
const otherOf = (f: Feed): Feed => (f === 0 ? 1 : 0);
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const rgba = ([r, g, b]: RGB, a: number) => `rgba(${r},${g},${b},${a})`;

/** Moves the active feed to frame f. On one clock the other feed moves with it. */
function place(cur: Frames, active: Feed, mode: Mode, f: number): Frames {
  if (mode === "sync") {
    return [f, f];
  }
  return active === 0 ? [f, cur[1]] : [cur[0], f];
}

function grainTile([r, g, b]: RGB): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = TILE;
  c.height = TILE;
  const x = c.getContext("2d");
  if (x) {
    const img = x.createImageData(TILE, TILE);
    for (let i = 0; i < img.data.length; i += 4) {
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = Math.random() * 255;
    }
    x.putImageData(img, 0, 0);
  }
  return c;
}

/** Resolves the screen tokens to RGB through a probe, since an accent can be a color-mix() the canvas can't read. */
function readPalette(el: HTMLElement): Palette | null {
  const px = document.createElement("canvas");
  px.width = 1;
  px.height = 1;
  const pg = px.getContext("2d", { willReadFrequently: true });
  if (!pg) {
    return null;
  }
  const probe = document.createElement("i");
  el.appendChild(probe);
  const rgb = (token: string): RGB => {
    probe.style.color = `var(${token})`;
    pg.clearRect(0, 0, 1, 1);
    pg.fillStyle = getComputedStyle(probe).color;
    pg.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0] = pg.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  };
  const on = rgb("--tf-on");
  const pal = { screen: rgb("--tf-screen"), on, a: rgb("--tf-a"), b: rgb("--tf-b"), dim: rgb("--tf-dim"), grain: grainTile(on) };
  probe.remove();
  return pal;
}

function fighter(g: Ctx, w: number, h: number, ph: number, s: number, p: Palette) {
  const kx = w * (0.15 + 0.5 * rnd(s)) + Math.sin(ph * 0.11) * w * 0.12;
  const ky = h * (0.1 + 0.3 * rnd(s + 1)) + Math.cos(ph * 0.08) * h * 0.1;
  const key = g.createRadialGradient(kx, ky, 0, kx, ky, w * 0.8);
  key.addColorStop(0, rgba(p.a, 0.62));
  key.addColorStop(0.3, rgba(p.a, 0.22));
  key.addColorStop(1, rgba(p.a, 0));
  g.fillStyle = key;
  g.fillRect(0, 0, w, h);

  g.save();
  g.globalCompositeOperation = "lighter";
  g.translate(w / 2, h / 2);
  g.rotate(-0.55 + 0.3 * rnd(s + 2));
  const span = w * 1.9;
  for (let i = 0; i < 6; i++) {
    const bw = w * (0.02 + 0.07 * rnd(s + 10 + i));
    const x = ((rnd(s + 20 + i) * span + ph * w * (0.01 + 0.012 * rnd(s + 30 + i))) % span) - span / 2;
    const al = 0.05 + 0.08 * rnd(s + 40 + i);
    const lg = g.createLinearGradient(0, -h, 0, h);
    lg.addColorStop(0, rgba(p.on, 0));
    lg.addColorStop(0.5, rgba(p.on, al));
    lg.addColorStop(1, rgba(p.on, 0));
    g.fillStyle = lg;
    g.fillRect(x, -h * 1.2, bw, h * 2.4);
  }
  g.restore();

  const y = h * (0.66 + 0.1 * rnd(s + 3));
  const floor = g.createLinearGradient(0, y, 0, h);
  floor.addColorStop(0, rgba(p.screen, 0));
  floor.addColorStop(1, rgba(p.screen, 0.75));
  g.fillStyle = floor;
  g.fillRect(0, y, w, h - y);
  const cx = 0.3 + 0.4 * rnd(s + 4) + Math.sin(ph * 0.05) * 0.1;
  const line = g.createLinearGradient(0, 0, w, 0);
  line.addColorStop(0, rgba(p.a, 0));
  line.addColorStop(cx, rgba(p.a, 0.7));
  line.addColorStop(1, rgba(p.a, 0));
  g.fillStyle = line;
  g.fillRect(0, y, w, 1.5);
}

function father(g: Ctx, w: number, h: number, ph: number, s: number, p: Palette) {
  const haze = g.createLinearGradient(0, 0, 0, h);
  haze.addColorStop(0, rgba(p.dim, 0.35));
  haze.addColorStop(0.55, rgba(p.b, 0.12));
  haze.addColorStop(1, rgba(p.screen, 0));
  g.fillStyle = haze;
  g.fillRect(0, 0, w, h);

  const wx = w * (0.5 + 0.35 * rnd(s)) + Math.sin(ph * 0.05) * w * 0.06;
  const wy = h * (0.2 + 0.25 * rnd(s + 1));
  const win = g.createRadialGradient(wx, wy, 0, wx, wy, w * 0.6);
  win.addColorStop(0, rgba(p.b, 0.45));
  win.addColorStop(0.45, rgba(p.b, 0.1));
  win.addColorStop(1, rgba(p.b, 0));
  g.fillStyle = win;
  g.fillRect(0, 0, w, h);

  g.save();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 11; i++) {
    const r = h * (0.05 + 0.14 * rnd(s + 50 + i));
    const x = (((rnd(s + 60 + i) * 1.4 + ph * 0.004 * (0.4 + rnd(s + 70 + i))) % 1.4) - 0.2) * w;
    const y = h * (0.1 + 0.75 * rnd(s + 80 + i)) + Math.sin(ph * 0.06 + i) * h * 0.04;
    const c = i % 3 === 0 ? p.on : p.b;
    const al = 0.05 + 0.1 * rnd(s + 90 + i);
    const bk = g.createRadialGradient(x, y, 0, x, y, r);
    bk.addColorStop(0, rgba(c, al * 0.6));
    bk.addColorStop(0.82, rgba(c, al));
    bk.addColorStop(1, rgba(c, 0));
    g.fillStyle = bk;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Draws one stand-in frame. Still frames hold one composition per chapter; cut dips to black at chapter changes. */
function drawFeed(cv: HTMLCanvasElement, feed: Feed, frame: number, p: Palette, still: boolean, cut: boolean) {
  const w = cv.clientWidth;
  const h = cv.clientHeight;
  if (!w || !h) {
    return;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  const g = cv.getContext("2d");
  if (!g) {
    return;
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const t = frame / FPS;
  const ch = chapterOf(frame);
  const ph = still ? 12 : t - ch * CH;
  const seed = ch * 17 + feed * 101 + 3;

  g.fillStyle = rgba(p.screen, 1);
  g.fillRect(0, 0, w, h);
  if (feed === 0) {
    fighter(g, w, h, ph, seed, p);
  } else {
    father(g, w, h, ph, seed, p);
  }

  const pat = g.createPattern(p.grain, "repeat");
  if (pat) {
    const k = still ? 0 : frame;
    const ox = Math.floor(rnd(k + 0.3) * TILE);
    const oy = Math.floor(rnd(k + 0.7) * TILE);
    g.save();
    g.translate(-ox, -oy);
    g.globalAlpha = feed === 0 ? 0.09 : 0.06;
    g.fillStyle = pat;
    g.fillRect(ox, oy, w, h);
    g.restore();
  }

  const vig = g.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.6);
  vig.addColorStop(0, rgba(p.screen, 0));
  vig.addColorStop(1, rgba(p.screen, feed === 0 ? 0.85 : 0.6));
  g.fillStyle = vig;
  g.fillRect(0, 0, w, h);
  const shade = g.createLinearGradient(0, h * 0.55, 0, h);
  shade.addColorStop(0, rgba(p.screen, 0));
  shade.addColorStop(1, rgba(p.screen, 0.55));
  g.fillStyle = shade;
  g.fillRect(0, h * 0.55, w, h * 0.45);

  if (cut) {
    const d = Math.abs(t - Math.round(t / CH) * CH);
    if (d < CUT) {
      g.fillStyle = rgba(p.screen, 0.9 * (1 - d / CUT));
      g.fillRect(0, 0, w, h);
    }
  }
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 2.5v11l9-5.5z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />
    </svg>
  );
}

function SwapIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M11 1.5l3.5 3.25L11 8V5.75H2v-2h9zM5 8v2.25h9v2H5v2.25L1.5 11.25z" />
    </svg>
  );
}

export function TwoFeeds() {
  const [frames, setFrames] = useState<Frames>([START, START]);
  const [active, setActive] = useState<Feed>(0);
  const [mode, setMode] = useState<Mode>("sync");
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pal, setPal] = useState<Palette | null>(null);
  const [size, setSize] = useState(0);
  const [swaps, setSwaps] = useState(0);
  const [msg, setMsg] = useState("Swap feeds at any moment, playing or paused.");
  const reduce = useReducedMotion();
  const theme = useThemeVersion();
  const keysId = "tf-keys";
  const root = useRef<HTMLDivElement>(null);
  const mainCv = useRef<HTMLCanvasElement>(null);
  const pipCv = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<Frames>([START, START]);

  const commit = useCallback((next: Frames) => {
    framesRef.current = next;
    setFrames(next);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) {
      return;
    }
    setPal(readPalette(el));
  }, [theme]);

  useEffect(() => {
    const el = root.current;
    if (!el) {
      return;
    }
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(() => setSize((n) => n + 1));
    for (const c of [mainCv.current, pipCv.current]) {
      if (c) {
        ro.observe(c);
      }
    }
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) {
      return;
    }
    let raf = 0;
    let last = -1;
    let acc = 0;
    const tick = (now: number) => {
      if (last >= 0) {
        acc += Math.min(Math.max(now - last, 0), 100) / 1000;
      }
      last = now;
      const n = Math.floor(acc * FPS);
      if (n > 0) {
        acc -= n / FPS;
        const cur = framesRef.current;
        const f = Math.min(END, cur[active] + n);
        commit(place(cur, active, mode, f));
        if (f >= END) {
          setPlaying(false);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, visible, active, mode, commit]);

  useEffect(() => {
    if (!pal) {
      return;
    }
    const o = otherOf(active);
    const moving = playing && !reduce;
    if (mainCv.current) {
      drawFeed(mainCv.current, active, frames[active], pal, reduce, moving);
    }
    if (pipCv.current) {
      drawFeed(pipCv.current, o, frames[o], pal, reduce, moving && mode === "sync");
    }
  }, [frames, active, mode, playing, pal, reduce, size]);

  const o = otherOf(active);
  const fa = frames[active];
  const fo = frames[o];
  const chapter = chapterOf(fa);
  const gap = Math.abs(fa - fo);
  const sec = Math.floor(fa / FPS);

  const seek = (f: number) => {
    commit(place(framesRef.current, active, mode, Math.min(END, Math.max(0, Math.round(f)))));
  };

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (framesRef.current[active] >= END) {
      seek(0);
    }
    setPlaying(true);
  };

  const swap = () => {
    const cur = framesRef.current;
    setActive(o);
    setSwaps((n) => n + 1);
    setMsg(
      mode === "sync"
        ? `Now on ${NAMES[o]} at ${clock(cur[o])}. Same moment.`
        : `Now on ${NAMES[o]} at ${clock(cur[o])}. ${NAMES[active]} stopped at ${clock(cur[active])}.`
    );
  };

  const changeMode = (m: Mode) => {
    if (m === mode) {
      return;
    }
    const f = framesRef.current[active];
    if (m === "solo") {
      commit(active === 0 ? [f, 0] : [0, f]);
      setMsg(`Two players now, each with its own clock. ${NAMES[o]} waits at 0:00.`);
    } else {
      commit([f, f]);
      setMsg(`One clock again. Both feeds at ${clock(f)}.`);
    }
    setMode(m);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) {
      return;
    }
    if (e.key === " " && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      if (!e.repeat) {
        togglePlay();
      }
    } else if (e.key === "s" || e.key === "S") {
      e.preventDefault();
      if (!e.repeat) {
        swap();
      }
    }
  };

  const onRangeKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const jumps: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -CH, PageUp: CH };
    const by = jumps[e.key];
    if (by === undefined) {
      return;
    }
    e.preventDefault();
    seek(fa + by * FPS);
  };

  return (
    <Panel className={playing ? "tf tf-live" : "tf"} hint="Stand-in footage, not the film">
      <div className="tf-body" ref={root} onKeyDown={onKey}>
        <div className="demo-bar">
          <Seg
            label="Clock"
            value={mode}
            onChange={changeMode}
            options={[
              { value: "sync", label: "One clock" },
              { value: "solo", label: "Two videos" },
            ]}
          />
          <span className={gap === 0 ? "tf-gap" : "tf-gap tf-gap-off"}>{gap === 0 ? "Feeds in step" : `Feeds ${clock(gap)} apart`}</span>
        </div>

        <div className="tf-screen" role="group" aria-label={`Player showing ${NAMES[active]}`} aria-describedby={keysId} tabIndex={0} onClick={togglePlay}>
          <canvas ref={mainCv} className="tf-main" role="img" aria-label={`Stand-in frame for ${NAMES[active]}: ${LOOKS[active]}. Chapter: ${CHAPTERS[chapter]}.`} />
          {swaps > 0 && <span key={swaps} className="tf-flash" aria-hidden="true" />}
          <span className="tf-name">
            <i aria-hidden="true" />
            {NAMES[active]}
          </span>
          <span className="tf-stand">Stand-in</span>
          {!playing && (
            <span className="tf-glyph" aria-hidden="true">
              <PlayIcon />
            </span>
          )}
          <span className="tf-tc">
            <span className="tf-ch">
              Ch {chapter + 1} · {CHAPTERS[chapter]}
            </span>
            <span className="tf-big">
              {pad(Math.floor(sec / 60))}:{pad(sec % 60)}
              <small aria-hidden="true">:{pad(fa % FPS)}</small>
            </span>
          </span>
          <button
            type="button"
            className="tf-pip"
            aria-label={`Swap to ${NAMES[o]}, at ${clock(fo)}`}
            onClick={(e) => {
              e.stopPropagation();
              swap();
            }}
          >
            <canvas ref={pipCv} aria-hidden="true" />
            <span className="tf-pip-l" aria-hidden="true">
              <b>{NAMES[o]}</b>
              <span>
                {clock(fo)}
                {mode === "solo" && " paused"}
              </span>
            </span>
          </button>
        </div>

        <div className="tf-rail">
          <div className="tf-track">
            <input
              className="tf-range"
              type="range"
              min={0}
              max={LEN}
              step={1}
              value={sec}
              onChange={(e) => seek(Number(e.target.value) * FPS)}
              onKeyDown={onRangeKey}
              aria-label={mode === "sync" ? "Shared clock" : `${NAMES[active]} clock`}
              aria-valuetext={`${clock(fa)} of ${clock(END)}, ${CHAPTERS[chapter]}`}
              style={{ "--f": fa / END } as CSSProperties}
            />
            {mode === "solo" && <span className="tf-ghost" style={{ "--g": fo / END } as CSSProperties} aria-hidden="true" />}
          </div>
          <span className="tf-time">
            {clock(fa)} / {clock(END)}
          </span>
        </div>

        <div className="tf-row">
          <button type="button" className="demo-btn tf-play" onClick={togglePlay}>
            {playing ? <PauseIcon /> : <PlayIcon />}
            {playing ? "Pause" : "Play"}
            <kbd aria-hidden="true">Space</kbd>
          </button>
          <button type="button" className="demo-btn pri tf-swap" onClick={swap} aria-keyshortcuts="S">
            <SwapIcon />
            Swap feed
            <kbd aria-hidden="true">S</kbd>
          </button>
        </div>

        <p className="tf-msg" aria-live="polite" aria-atomic="true">
          {msg}
        </p>
        <p className="demo-note">
          {mode === "sync"
            ? "One clock runs both feeds. Swap at any moment and the time holds."
            : "A comparison made for this page: two ordinary players, each with its own clock. Swap and you land wherever the other one was left."}
        </p>
        <span id={keysId} className="tf-sr">
          Space plays or pauses. S swaps feeds.
        </span>
      </div>
    </Panel>
  );
}
