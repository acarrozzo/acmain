"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { isAside, isDemo, isFigure, isHeading, isVideo, type Aside, type Block, type Demo, type Figure, type Heading, type Video } from "@/content/types";
import { DemoBlock } from "./demos";
import { A } from "./A";
import { Tuner, useDisplay, type Display } from "./MediaTune";

/** The display a figure gets when its content does not name one: a hairline at breakout width, a mat for phones, the text column for artwork with a note. */
function recFig(f: Figure): Display {
  const frame = f.frame ?? (f.device === "phone" ? "mat" : f.cutout ? "bare" : "hair");
  const width = f.width ?? (f.note || f.half ? "col" : "break");
  return { frame, width };
}

type GalleryApi = { figures: Figure[]; open: (i: number) => void };

/** Every picture the viewer can show: each figure, then the phones drawn beside it, which share its caption. */
const slidesOf = (figures: Figure[]): Figure[] =>
  figures.flatMap((f) => [f, ...(f.more ?? []).map((m) => ({ image: m.image, alt: m.alt, caption: f.caption }))]);
const GalleryCtx = createContext<GalleryApi | null>(null);

/**
 * The page's figures as one carousel. Wrap the part of a page whose figures
 * belong together; each Fig inside opens the lightbox at its own place, and
 * the visitor moves through the rest with the buttons or the arrow keys.
 * Nested galleries defer to the outer one, so Story can always wrap itself.
 */
export function Gallery({ figures, children }: { figures: Figure[]; children: React.ReactNode }) {
  const parent = useContext(GalleryCtx);
  const [at, setAt] = useState<number | null>(null);
  const open = useCallback((i: number) => setAt(i), []);
  if (parent) return <>{children}</>;
  const slides = slidesOf(figures);
  return (
    <GalleryCtx.Provider value={{ figures: slides, open }}>
      {children}
      {at !== null && <Lightbox figures={slides} start={at} onClose={() => setAt(null)} />}
    </GalleryCtx.Provider>
  );
}

/**
 * One figure: the screenshot inside a minimal window, on a stage that takes
 * the theme, with a caption under it. A plate keeps the frame but drops the
 * window bar. Inside a Gallery either one opens the lightbox.
 */
export function Fig({ f, lead }: { f: Figure; lead?: boolean }) {
  const g = useContext(GalleryCtx);
  /** Wrap a picture in the button that opens it in the viewer, at its own place. */
  const zoom = (src: string, node: React.ReactNode) => {
    const n = g ? g.figures.findIndex((x) => x.image === src) : -1;
    return g && n >= 0 ? (
      <button type="button" className="fig-btn" onClick={() => g.open(n)} aria-label={`Open image ${n + 1} of ${g.figures.length}`}>
        {node}
      </button>
    ) : (
      node
    );
  };
  const rec = recFig(f);
  const [d, setD] = useDisplay(f.image, rec);
  /** A cutout has no background of its own, so it only stands in when nothing is drawn behind or around the picture. */
  const cut = d.frame === "bare" && f.cutout ? f.cutout : null;
  const img = <img src={cut ?? f.image} alt={f.alt} loading={lead ? "eager" : "lazy"} decoding="async" />;
  const art = f.device === "laptop" ? (
    <div className="dev dev-laptop">
      <div className="dev-screen">{img}</div>
      <div className="dev-base" aria-hidden="true" />
    </div>
  ) : f.device === "phone" ? (
    <div className="dev dev-phones">
      <div className="dev-phone">{zoom(f.image, img)}</div>
      {f.more?.map((m) => (
        <div key={m.image} className="dev-phone">
          {zoom(m.image, <img src={m.image} alt={m.alt} loading="lazy" decoding="async" />)}
        </div>
      ))}
    </div>
  ) : (
    <div className={f.plate ? "win win-bare" : "win"}>
      {!f.plate && (
        <div className="win-bar" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      )}
      <div className="win-body">{img}</div>
    </div>
  );
  /** Phones side by side are separate pictures, so each is its own button; anything else is one. */
  const clickable = f.device === "phone" ? art : zoom(f.image, art);
  const cls = ["fig", "mx", lead && "fig-lead", f.plate && "fig-plate", f.half && "fig-half", f.device && "fig-dev", cut && "fig-cut"].filter(Boolean).join(" ");
  return (
    <figure className={cls} data-frame={d.frame} data-w={d.width}>
      <Tuner d={d} rec={rec} set={setD} />
      <div className={f.note ? "stage stage-row" : "stage"}>
        {clickable}
        {f.note && (
          <div className="fig-note">
            <p>{f.note}</p>
            {f.links && f.links.length > 0 && (
              <div className="acts">
                {f.links.map((l, i) => (
                  <A key={l.href} href={l.href} className={i === 0 ? "btn pri" : "btn"}>
                    {l.label}
                  </A>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {(f.caption || f.to) && (
        <figcaption>
          {f.caption}
          {f.to && <>{" "}<a className="fig-to" href={f.to.href}>{f.to.label} →</a></>}
        </figcaption>
      )}
    </figure>
  );
}

/** A clip on the same stage as a figure, with the browser's own controls. Nothing loads until it is played. */
export function Vid({ v }: { v: Video }) {
  return (
    <figure className="fig fig-plate">
      <div className="stage">
        <div className="win win-bare">
          <div className="win-body">
            <video src={v.video} poster={v.poster} controls preload="metadata" playsInline className={v.square ? "sq" : undefined} />
          </div>
        </div>
      </div>
      {v.caption && <figcaption>{v.caption}</figcaption>}
    </figure>
  );
}

/**
 * One clip, or clips from the same session side by side, sharing one frame and
 * one width. A square clip by itself stays the size it has in a row of two, on
 * the text column, so it never fills the page.
 */
export function Vids({ vids }: { vids: Video[] }) {
  const first = vids[0];
  const solo = vids.length === 1 && Boolean(first?.square);
  const rec: Display = { frame: first?.frame ?? "hair", width: first?.width ?? (solo ? "col" : "break") };
  const [d, setD] = useDisplay(first?.video ?? "vids", rec);
  if (!first) return null;
  return (
    <div className={solo ? "mx vids vids-solo" : "mx vids"} data-frame={d.frame} data-w={d.width}>
      <Tuner d={d} rec={rec} set={setD} />
      <div className={vids.length > 1 ? "vid-row" : undefined}>
        {vids.map((v) => (
          <Vid key={v.video} v={v} />
        ))}
      </div>
    </div>
  );
}

type Run = { paras: string[] } | { vids: Video[] } | Figure | Aside | Demo | Heading;

/**
 * A project's story. Runs of paragraphs share one `.copy` measure so the
 * paragraph spacing holds; each figure breaks the run at column width, and
 * consecutive videos sit side by side.
 */
export function Story({ blocks }: { blocks: Block[] }) {
  const groups: Run[] = [];
  for (const b of blocks) {
    const last = groups[groups.length - 1];
    if (isFigure(b) || isAside(b) || isDemo(b) || isHeading(b)) groups.push(b);
    else if (isVideo(b)) {
      if (last && "vids" in last) last.vids.push(b);
      else groups.push({ vids: [b] });
    } else {
      if (last && "paras" in last) last.paras.push(b);
      else groups.push({ paras: [b] });
    }
  }
  return (
    <Gallery figures={blocks.filter(isFigure)}>
      <div className="story">
        {groups.map((g, i) =>
          "paras" in g ? (
            <div className="copy" key={i}>
              {g.paras.map((para, j) => (
                <p key={j}>{para}</p>
              ))}
            </div>
          ) : "aside" in g ? (
            <aside className="aside-box" key={i}>
              {g.label && <span className="mono">{g.label}</span>}
              <p>{g.aside}</p>
            </aside>
          ) : "demo" in g ? (
            <DemoBlock key={i} d={g} />
          ) : "heading" in g ? (
            <h3 className="story-h" key={i}>{g.heading}</h3>
          ) : "vids" in g ? (
            <Vids key={i} vids={g.vids} />
          ) : (
            <Fig key={i} f={g} />
          ),
        )}
      </div>
    </Gallery>
  );
}

/** The overlay: one figure at a time, counter and controls top right, caption below. */
function Lightbox({ figures, start, onClose }: { figures: Figure[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const n = figures.length;
  const box = useRef<HTMLDivElement>(null);
  const step = useCallback((d: number) => setI((x) => (((x + d) % n) + n) % n), [n]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      opener?.focus?.();
    };
  }, [onClose, step]);

  const f = figures[i];
  if (!f) return null;
  return (
    <div
      ref={box}
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={`Image ${i + 1} of ${n}`}
      tabIndex={-1}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ctrl">
        {n > 1 && (
          <>
            <span className="ctr mono">
              {i + 1} / {n}
            </span>
            <button type="button" className="nx" aria-label="Previous" onClick={() => step(-1)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" className="nx" aria-label="Next" onClick={() => step(1)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}
        <button type="button" className="pp" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <img key={f.image} src={f.image} alt={f.alt} />
      <figcaption>{f.caption ?? f.alt}</figcaption>
    </div>
  );
}
