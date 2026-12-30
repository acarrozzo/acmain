"use client";

import { useEffect, useState } from "react";

export type Shot = { n: number; file: string; view: string; shows: string; src: string; thumb: string };

/**
 * TEMPORARY, development only. Every screenshot in the library for one game,
 * as a compact sheet at the bottom of its page, for choosing which ones the
 * article should use.
 *
 * A picture opens large in the page's preview (components/home/Preview.tsx);
 * the line under it ticks it. Ticks are kept in this browser (localStorage
 * key `ac-shots`, by page), and "Copy picks" puts the file names on the
 * clipboard. The page passes no shots on the live site, so nothing renders.
 */
const KEY = "ac-shots";
const load = (): Record<string, string[]> => {
  try {
    const all = JSON.parse(window.localStorage.getItem(KEY) || "{}");
    return all && typeof all === "object" ? all : {};
  } catch {
    return {};
  }
};
const save = (all: Record<string, string[]>) => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* private mode or a full store: picks last for this visit only */
  }
};
const pad = (n: number) => String(n).padStart(2, "0");
/** "bit-raptor-20-violet-crown-dark-prince-desktop.png" → "violet crown dark prince" */
const label = (s: Shot) => s.file.replace(/\.(png|jpe?g)$/i, "").replace(new RegExp(`-${s.view}$`), "").replace(/^.*?-\d{2}-/, "").replace(/-/g, " ");

export function ShotSheet({ shots, name, href }: { shots: Shot[]; name: string; href: string }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [view, setView] = useState("all");
  const [said, setSaid] = useState("");
  /** The list as text, shown only when the browser refuses the clipboard, so it can still be copied by hand. */
  const [fallback, setFallback] = useState("");

  useEffect(() => {
    const mine = load()[window.location.pathname];
    setPicked(Array.isArray(mine) ? mine.filter((f) => shots.some((s) => s.file === f)) : []);
  }, [shots]);

  if (shots.length === 0) return null;

  const store = (next: string[]) => {
    setPicked(next);
    const all = load();
    if (next.length) all[window.location.pathname] = next;
    else delete all[window.location.pathname];
    save(all);
  };
  const toggle = (file: string) => {
    setSaid("");
    setFallback("");
    store(picked.includes(file) ? picked.filter((f) => f !== file) : [...picked, file]);
  };
  const copy = async () => {
    const lines = shots.filter((s) => picked.includes(s.file)).map((s) => s.file);
    const text = [window.location.pathname, ...lines].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setSaid(`Copied ${lines.length}`);
      setFallback("");
    } catch {
      setSaid("The browser blocked the copy. Select the list below.");
      setFallback(text);
    }
  };

  const views = Array.from(new Set(shots.map((s) => s.view)));
  const shown = shots.filter((s) => (view === "all" ? true : view === "picked" ? picked.includes(s.file) : s.view === view));

  return (
    <section className="h-sec shotsheet" aria-label="All screenshots, development only">
      <div className="h-sh">
        <h2>All screenshots</h2>
        <span className="h-cnt"><span>{shots.length} · development only</span></span>
      </div>
      <div className="ss-bar">
        <span className="ss-views" role="group" aria-label="Show">
          {["all", ...(views.length > 1 ? views : []), "picked"].map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
              {v === "picked" ? `picked ${picked.length}` : v}
            </button>
          ))}
        </span>
        <span className="ss-acts">
          <span aria-live="polite">{said}</span>
          <button type="button" onClick={copy} disabled={picked.length === 0}>Copy picks</button>
          <button type="button" onClick={() => { store([]); setSaid(""); setFallback(""); }} disabled={picked.length === 0}>Clear</button>
        </span>
      </div>
      {fallback && <textarea className="ss-text" readOnly rows={Math.min(12, fallback.split("\n").length)} value={fallback} aria-label="Picked screenshots" onFocus={(e) => e.currentTarget.select()} />}
      {shown.length === 0 ? (
        <p className="ss-none">Nothing picked yet. Tick the line under a picture.</p>
      ) : (
        <ol className="ss-grid">
          {shown.map((s) => {
            const on = picked.includes(s.file);
            return (
              <li key={s.file} className={on ? "ss-on" : undefined}>
                <button
                  type="button"
                  className="ss-th"
                  aria-label={`Open shot ${s.n} large: ${s.shows}`}
                  title={s.shows}
                  data-preview={s.src}
                  data-name={`${name} · ${pad(s.n)} ${label(s)}`}
                  data-sub={s.shows}
                  data-href={href}
                >
                  <img src={s.thumb} alt="" loading="lazy" decoding="async" />
                </button>
                <button type="button" className="ss-pick" aria-pressed={on} onClick={() => toggle(s.file)} title={on ? "Picked. Click to drop it." : "Click to pick this one."}>
                  <i aria-hidden="true" />
                  <b>{pad(s.n)}</b>
                  <span>{label(s)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
