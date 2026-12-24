"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import type { PaletteItem } from "@/lib/nav";
import { ExternalMark, isExternal } from "./A";
import {
  DEFAULT_DARK,
  DEFAULT_LIGHT,
  THEMES,
  applyTheme,
  currentTheme,
  pickFor,
  themeById,
  themeSwatch,
  type ThemeMode,
} from "@/lib/themes";

type Row = PaletteItem & { theme?: string };
type Picks = Record<ThemeMode, string>;

/** Words that bring up the themes when typed. "dark" and "light" match the rows' own group names. */
const THEME_WORDS = ["theme", "themes", "color", "colour", "colors", "colours", "palette"];

/**
 * Jump anywhere by typing, or change the theme. Opens from the ⌘K pill or
 * ⌘K / Ctrl+K. Arrow keys move, Enter goes, Escape closes.
 *
 * Typing "theme", "dark" or "light" lists the themes too: a second way in
 * beside the caret next to ☾ (ThemeMenu). Moving onto a theme row previews it
 * on the whole page; Enter or a click keeps it as that mode's pick, and
 * closing without keeping puts the old one back.
 *
 * The dialog is rendered on the body: the header sits in its own layer under
 * the page's content, so a dialog left inside it opens behind figures and
 * working pieces.
 */
export function CommandPalette({ items }: { items: PaletteItem[] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<Picks>({ dark: DEFAULT_DARK, light: DEFAULT_LIGHT });
  const kept = useRef("");
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const themeRows: Row[] = useMemo(
    () => THEMES.map((t) => ({ label: t.name, href: `#theme-${t.id}`, group: t.mode === "dark" ? "Dark theme" : "Light theme", theme: t.id })),
    [],
  );

  const results: Row[] = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    const hit = (i: Row) => i.label.toLowerCase().includes(needle) || i.group.toLowerCase().includes(needle);
    const wantsThemes = THEME_WORDS.some((w) => w.startsWith(needle) || needle.startsWith(w));
    return [...items.filter(hit), ...themeRows.filter((r) => wantsThemes || hit(r))];
  }, [items, themeRows, q]);

  const preview = (id: string) => {
    if (currentTheme() !== id) applyTheme(id, false);
  };
  const restore = () => preview(kept.current);
  const keep = (id: string) => {
    applyTheme(id);
    kept.current = id;
    setPicks({ dark: pickFor("dark"), light: pickFor("light") });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      kept.current = currentTheme();
      setPicks({ dark: pickFor("dark"), light: pickFor("light") });
      setQ("");
      setIdx(0);
      requestAnimationFrame(() => input.current?.focus());
    } else if (kept.current && currentTheme() !== kept.current) {
      // Closed while previewing: put the kept theme back.
      applyTheme(kept.current, false);
    }
  }, [open]);

  useEffect(() => setIdx(0), [q]);

  // Moving onto a theme row previews it; moving off one puts the kept theme back.
  useEffect(() => {
    if (!open) return;
    const r = results[idx];
    if (r?.theme) preview(r.theme);
    else if (currentTheme() !== kept.current) restore();
    // preview/restore only touch the page, so they are safe to leave out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, idx, results]);

  const go = (r: Row) => {
    if (r.theme) {
      keep(r.theme);
      return;
    }
    setOpen(false);
    if (isExternal(r.href)) window.open(r.href, "_blank", "noopener");
    else router.push(r.href);
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIdx((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIdx((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const r = results[idx];
      if (r) go(r);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Search the site or change the theme" title="Jump to a page, or pick a theme">
        <span className="pal-k">⌘K</span>
        {/* A phone has no ⌘ key: the slim bar shows a lens there instead (home.css). */}
        <svg className="pal-lens" viewBox="0 0 12 12" aria-hidden="true"><circle cx="5" cy="5" r="3.6" /><path d="M8 8l3 3" /></svg>
      </button>
      {open && createPortal(
        <div className="pal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="pal" role="dialog" aria-modal="true" aria-label="Jump to a page, or pick a theme">
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onInputKey}
              placeholder="Jump to a page, or type “theme”…"
              aria-label="Search"
              autoComplete="off"
            />
            {results.length === 0 ? (
              <div className="empty">Nothing by that name. It may be archived.</div>
            ) : (
              <ul role="listbox">
                {results.map((r, i) => {
                  const t = r.theme ? themeById(r.theme) : undefined;
                  const ext = isExternal(r.href);
                  return (
                    <li key={r.href + r.label} role="option" aria-selected={i === idx}>
                      <a
                        href={r.href}
                        {...(ext ? { target: "_blank", rel: "noopener" } : {})}
                        className={i === idx ? "on" : undefined}
                        onMouseEnter={() => setIdx(i)}
                        onClick={(e) => { e.preventDefault(); go(r); }}
                      >
                        <span className="pal-lb">
                          {t && <i className="sw" style={{ ["--c" as string]: themeSwatch(t) }} aria-hidden="true" />}
                          {r.label}
                          {ext && <ExternalMark />}
                        </span>
                        <span className="g">{t && picks[t.mode] === t.id ? `${r.group} · picked` : r.group}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
