"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Frame, Width } from "@/content/types";

/**
 * TRIAL (22 Nov 2026): a selector on every piece of media in a story, for
 * trying frames and widths in place. Picks are kept in this browser only
 * (localStorage, per page); nothing is written to the content files. Once the
 * picks are settled they move into `frame` / `width` on the content, and this
 * file, the <Tuner> and <MediaPicks> call sites and the `.tune` rules go.
 *
 * The selector shows in development only, and only after the corner button
 * is pressed. The recommended display applies everywhere, including a
 * production build.
 */
export const TUNE = process.env.NODE_ENV !== "production";

export type Display = { frame: Frame; width: Width };

const FRAMES: [Frame, string][] = [
  ["now", "Today"],
  ["bare", "Bare"],
  ["hair", "Hairline"],
  ["lift", "Lift"],
  ["mat", "Mat"],
];
const WIDTHS: [Width, string][] = [
  ["col", "Column"],
  ["break", "Breakout"],
  ["wide", "Wide"],
];

const STORE = "ac-media";
const RESET = "ac-media-reset";
type Saved = Record<string, Record<string, Display>>;

const isFrame = (v: unknown): v is Frame => FRAMES.some(([k]) => k === v);
const isWidth = (v: unknown): v is Width => WIDTHS.some(([k]) => k === v);

function load(): Saved {
  try {
    const v = JSON.parse(window.localStorage.getItem(STORE) ?? "{}");
    return v && typeof v === "object" ? (v as Saved) : {};
  } catch {
    return {};
  }
}
function save(all: Saved) {
  try {
    window.localStorage.setItem(STORE, JSON.stringify(all));
  } catch {
    /* private window or blocked storage: the pick still holds until reload */
  }
}

/** What is on the page right now, by media key, so the picks can be copied out. */
const live = new Map<string, { now: Display; rec: Display }>();

/**
 * One piece of media's display: the recommendation until the visitor picks
 * something else, then the pick, remembered for this page in this browser.
 */
export function useDisplay(id: string, rec: Display): [Display, (next: Partial<Display>) => void] {
  const [d, setD] = useState<Display>(rec);
  const { frame, width } = rec;

  useEffect(() => {
    if (!TUNE) return;
    const read = () => {
      const s = load()[window.location.pathname]?.[id];
      setD(s && isFrame(s.frame) && isWidth(s.width) ? s : { frame, width });
    };
    read();
    window.addEventListener(RESET, read);
    return () => window.removeEventListener(RESET, read);
  }, [id, frame, width]);

  useEffect(() => {
    live.set(id, { now: d, rec: { frame, width } });
    return () => {
      live.delete(id);
    };
  }, [id, d, frame, width]);

  const set = useCallback(
    (next: Partial<Display>) => {
      setD((cur) => {
        const merged = { ...cur, ...next };
        const all = load();
        const path = window.location.pathname;
        all[path] = { ...all[path], [id]: merged };
        save(all);
        return merged;
      });
    },
    [id],
  );
  return [d, set];
}

/**
 * Whether the selectors are showing. They start closed on every page load, so
 * a page first appears the way a visitor will see it; the small button that
 * <MediaPicks> draws in the corner opens them. Picks apply either way.
 */
let showing = false;
const watchers = new Set<() => void>();
const watch = (fn: () => void) => {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
};
const setShowing = (v: boolean) => {
  showing = v;
  watchers.forEach((fn) => fn());
};
const useShowing = () => useSyncExternalStore(watch, () => showing, () => false);

/** The selector itself: frame and width, the recommendation marked with a dot. */
export function Tuner({ d, rec, set }: { d: Display; rec: Display; set: (next: Partial<Display>) => void }) {
  const on = useShowing();
  if (!TUNE || !on) return null;
  return (
    <div className="tune" role="group" aria-label="Display options for this media (trial)">
      <span className="tune-g">
        {FRAMES.map(([k, label]) => (
          <button key={k} type="button" className={k === rec.frame ? "rec" : undefined} aria-pressed={d.frame === k} onClick={() => set({ frame: k })}>
            {label}
          </button>
        ))}
      </span>
      <span className="tune-g">
        {WIDTHS.map(([k, label]) => (
          <button key={k} type="button" className={k === rec.width ? "rec" : undefined} aria-pressed={d.width === k} onClick={() => set({ width: k })}>
            {label}
          </button>
        ))}
      </span>
    </div>
  );
}

/**
 * The corner button that opens and closes the selectors, and, while they are
 * open, one line under the story: copy this page's picks as JSON, or go back
 * to the recommendations.
 */
export function MediaPicks() {
  const on = useShowing();
  const [said, setSaid] = useState("");
  if (!TUNE) return null;

  const copy = async () => {
    const picks: Record<string, Display & { changed?: true }> = {};
    live.forEach((v, k) => {
      picks[k] = v.now.frame !== v.rec.frame || v.now.width !== v.rec.width ? { ...v.now, changed: true } : v.now;
    });
    const text = JSON.stringify({ page: window.location.pathname, picks }, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setSaid(`Copied ${live.size} picks`);
    } catch {
      setSaid("Copy was blocked by the browser");
    }
  };
  const reset = () => {
    const all = load();
    delete all[window.location.pathname];
    save(all);
    window.dispatchEvent(new Event(RESET));
    setSaid("Back to the recommendations");
  };

  return (
    <>
      <button
        type="button"
        className="tune-toggle"
        aria-pressed={on}
        aria-label={on ? "Hide the media display options" : "Show the media display options"}
        title="Media display options · development only"
        onClick={() => setShowing(!on)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 4.5h12M2 11.5h12" />
          <circle cx="6" cy="4.5" r="1.8" />
          <circle cx="10" cy="11.5" r="1.8" />
        </svg>
      </button>
      {on && (
        <div className="tune tune-page" role="group" aria-label="Display picks on this page (trial)">
          <span>Display trial · a dot marks my recommendation</span>
          <span className="tune-g">
            <button type="button" onClick={copy}>Copy this page&rsquo;s picks</button>
            <button type="button" onClick={reset}>Reset page</button>
          </span>
          <span aria-live="polite">{said}</span>
        </div>
      )}
    </>
  );
}
