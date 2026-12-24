"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  DEFAULT_DARK,
  DEFAULT_LIGHT,
  applyTheme,
  currentTheme,
  pickFor,
  resetThemes,
  themeById,
  themesFor,
  type ThemeMode,
} from "@/lib/themes";

type Picks = Record<ThemeMode, string>;
const MODES: [ThemeMode, string][] = [
  ["dark", "Dark"],
  ["light", "Light"],
];
const WIDTH = 340;
const GUTTER = 16;

/**
 * The caret beside ☾: opens the theme picker. A visitor keeps one dark and one
 * light theme, and ☾ flips between them. Each theme is a specimen tile: "Aa"
 * in its text colour on its page colour, underlined in its accent the way a
 * link is, with its name. Hovering or focusing a tile previews it on the whole
 * page; a click keeps it; closing without keeping puts the old one back.
 * Reset returns to Midnight and Paper.
 *
 * The popover is rendered on the body, under the button: the header sits in
 * its own layer under the page's content, so a popover left inside it would
 * open behind figures and working pieces.
 */
export function ThemeMenu() {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  /** The theme named along the bottom: the one being previewed, else the one on screen. */
  const [shown, setShown] = useState("");
  const [picks, setPicks] = useState<Picks>({ dark: DEFAULT_DARK, light: DEFAULT_LIGHT });
  const kept = useRef("");
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);

  const place = () => {
    const anchor = btn.current?.parentElement ?? btn.current;
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const width = Math.min(WIDTH, vw - GUTTER * 2);
    const left = Math.max(GUTTER, Math.min(r.right - width, vw - GUTTER - width)) + window.scrollX;
    setPos({ top: r.bottom + window.scrollY + 8, left, width });
  };

  const preview = (id: string) => {
    if (currentTheme() !== id) applyTheme(id, false);
    setShown(id);
  };
  const restore = () => preview(kept.current);
  const keep = (id: string) => {
    applyTheme(id);
    kept.current = id;
    setShown(id);
    setPicks({ dark: pickFor("dark"), light: pickFor("light") });
  };
  const reset = () => {
    resetThemes();
    kept.current = currentTheme();
    setShown(kept.current);
    setPicks({ dark: DEFAULT_DARK, light: DEFAULT_LIGHT });
  };
  const close = (focusButton = false) => {
    setOpen(false);
    if (focusButton) btn.current?.focus();
  };

  useLayoutEffect(() => {
    if (!open) return;
    kept.current = currentTheme();
    setShown(kept.current);
    setPicks({ dark: pickFor("dark"), light: pickFor("light") });
    place();
  }, [open]);

  useEffect(() => {
    if (open) {
      // Start on the pick for the mode on screen, so the arrow keys and Tab begin there.
      const mode = themeById(currentTheme())?.mode ?? "dark";
      requestAnimationFrame(() => box.current?.querySelector<HTMLButtonElement>(`[data-mode="${mode}"] [aria-pressed="true"]`)?.focus({ preventScroll: true }));
      const onDown = (e: MouseEvent) => {
        const t = e.target as Node;
        if (box.current?.contains(t) || btn.current?.contains(t)) return;
        close();
      };
      const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(true); };
      window.addEventListener("mousedown", onDown);
      window.addEventListener("keydown", onKey);
      window.addEventListener("resize", place);
      /* The caret stays put when the header is the slim bar, while the page moves under it. */
      window.addEventListener("scroll", place, { passive: true });
      return () => {
        window.removeEventListener("scroll", place);
        window.removeEventListener("mousedown", onDown);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", place);
      };
    }
    if (kept.current && currentTheme() !== kept.current) applyTheme(kept.current, false);
  }, [open]);

  const named = themeById(shown);
  const isDefault = picks.dark === DEFAULT_DARK && picks.light === DEFAULT_LIGHT;

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="h-caret"
        aria-label="Pick themes"
        title="Pick a dark and a light theme"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg>
      </button>
      {open && pos && createPortal(
        <div ref={box} className="tm" role="dialog" aria-label="Themes" style={{ top: pos.top, left: pos.left, width: pos.width }} onMouseLeave={restore}>
          <div className="tm-hd">
            <span>Themes</span>
            <button type="button" className="tm-reset" onClick={reset} disabled={isDefault} title="Back to Midnight and Paper">
              Reset to default
            </button>
          </div>
          {MODES.map(([mode, label]) => (
            <div key={mode} className="tm-sec">
              <b className="tm-lbl">{label}</b>
              <div className="tm-tiles" data-mode={mode} role="group" aria-label={`${label} themes`}>
                {themesFor(mode).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="tm-tile"
                    aria-label={`${t.name}, ${mode} theme`}
                    aria-pressed={picks[mode] === t.id}
                    style={{ background: t.c.paper }}
                    onMouseEnter={() => preview(t.id)}
                    onFocus={() => preview(t.id)}
                    onBlur={restore}
                    onClick={() => keep(t.id)}
                  >
                    <b style={{ color: t.c.ink, textDecorationColor: t.c.accent }} aria-hidden="true">Aa</b>
                    <span style={{ color: t.c.muted }}>{t.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          {named && (
            <p className="tm-ft">
              <strong style={{ color: named.c.accent }}>{named.name}</strong> · {named.blurb}
            </p>
          )}
        </div>,
        document.body,
      )}
    </>
  );
}
