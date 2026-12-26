"use client";

import { useSyncExternalStore } from "react";
import { DEV_TOOLS } from "@/lib/dev";

/**
 * TEMPORARY, development only. One small button in the corner of every page
 * that shows and hides the site's temporary tools: the per-media display
 * selectors on article pages (components/MediaTune.tsx) and the layout
 * buttons on the home page (components/home/LayoutSwitch.tsx).
 *
 * The tools start hidden on every page load, so a page first appears the way
 * a visitor will see it. Saved picks apply either way. On the live site there
 * is no button and no tools.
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

/** Whether the temporary tools are showing. Always false on the live site. */
export function useDevTools(): boolean {
  const on = useSyncExternalStore(watch, () => showing, () => false);
  return DEV_TOOLS && on;
}

/** The corner button. Mounted once, in the root layout. */
export function DevSwitch() {
  const on = useDevTools();
  if (!DEV_TOOLS) return null;
  return (
    <button
      type="button"
      className="tune-toggle"
      aria-pressed={on}
      aria-label={on ? "Hide the layout and display options" : "Show the layout and display options"}
      title="Layout and display options · development only"
      onClick={() => setShowing(!on)}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M2 4.5h12M2 11.5h12" />
        <circle cx="6" cy="4.5" r="1.8" />
        <circle cx="10" cy="11.5" r="1.8" />
      </svg>
    </button>
  );
}
