"use client";

import { useEffect, useRef, useState } from "react";
import { CommandPalette } from "@/components/CommandPalette";
import { ThemeMenu } from "@/components/ThemeMenu";
import { flipMode } from "@/lib/themes";
import type { PaletteItem } from "@/lib/nav";

export type HeaderLink = { label: string; href: string };
/** Where a case study sits: its practice and its own name. The slim bar shows it once the page title has scrolled away. */
export type HeaderWhere = { section: HeaderLink; title: string };

/** The slim bar's height, by width: a phone gets a taller row for thumbs. Keep in step with `.h-hd.h-fix` in home.css. */
const BAR = { wide: 44, phone: 48 };
const PHONE = "(max-width: 559px)";
/** How far the reader must scroll before the bar reacts: it leaves quickly, and comes back only on a deliberate scroll up. */
const LEAVE_AFTER = 10;
const RETURN_AFTER = 28;

/**
 * The reveal's soft edge: a Gaussian falloff sampled into gradient stops, solid out to CORE of the radius and clear at the rim.
 * It is a CSS gradient and not a blurred SVG circle, because the SVG filter's region cropped the blur into straight edges.
 */
const CORE = 0.375;
const FALLOFF = [1, 0.994, 0.977, 0.933, 0.841, 0.691, 0.5, 0.309, 0.159, 0.067, 0.023, 0.006, 0];
const MASK = `radial-gradient(closest-side,${FALLOFF.map((a, i) => `rgb(0 0 0/${a}) ${(100 * (CORE + ((1 - CORE) * i) / (FALLOFF.length - 1))).toFixed(2)}%`).join(",")})`;

/** Flip the theme with a blurred circle that grows from the button, like paulstamatiou.com. */
function flipTheme(btn: HTMLElement | null) {
  /** The other mode, in the visitor's pick for it (chosen from the caret beside ☾, or by typing "theme" in ⌘K). */
  const apply = flipMode;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const d = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
  if (!d.startViewTransition || reduced || !btn) { apply(); return; }
  const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  /* Sized so the solid core reaches the farthest corner by the last frame; any smaller and the rest of the page pops in when the transition ends.
     It grows to several screens wide, so it eases in and out (as on the reference site) to keep the first half a slow bloom. */
  const s = (2 * Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) / CORE;
  const st = document.createElement("style");
  /* Both mask sizes are spelled out: a gradient has no ratio, so a lone width would leave the height at 100% of the page. */
  st.textContent = `::view-transition-group(root){animation-duration:800ms}::view-transition-new(root){animation:ac-reveal 800ms ease-in-out forwards;mask:${MASK} ${x}px ${y}px/0 0 no-repeat}::view-transition-old(root){animation:none;z-index:-1}@keyframes ac-reveal{0%{mask-position:${x}px ${y}px;mask-size:0 0}100%{mask-position:${x - s / 2}px ${y - s / 2}px;mask-size:${s}px ${s}px}}`;
  document.head.appendChild(st);
  d.startViewTransition(apply).finished.then(() => st.remove(), () => st.remove());
}

/**
 * One row: the name on the left, the nav and controls on the right, a hairline under. The A lives in the footer.
 *
 * At the top of a page it rests in the column, as it always has. Scroll down and it leaves with the page. Scroll
 * back up and the same header returns as a slim bar fixed to the top edge, so the links, search and the theme
 * switch are one small scroll away anywhere on a long page. In the bar the name shortens to its initials and
 * the links fold into a Menu button, at every width. On a case study the bar also names the page, with a
 * hairline of progress under it; that line stays on the top edge of the window when the bar itself leaves.
 *
 * It is one element, not a copy: a second header would mean a second palette and a second theme menu. The
 * wrapper keeps the header's place in the page while the header itself is fixed.
 */
export function Header({ name, links, palette, where }: { name: string; links: HeaderLink[]; palette: PaletteItem[]; where?: HeaderWhere }) {
  const wrap = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [menu, setMenu] = useState(false);
  /** "Anthony Carrozzo" → "AC": what the slim bar shows in place of the full name. */
  const initials = name.split(/\s+/).map((w) => w.charAt(0)).join("");

  useEffect(() => {
    const hd = bar.current, box = wrap.current;
    if (!hd || !box) return;
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia(PHONE);
    let last = Math.max(0, window.scrollY), run = 0, fixed = false, shown = false, timer = 0;
    /** `hand`: the scroll position where the resting header's name sits exactly where the bar draws it, so one can hand over to the other unseen. */
    let hand = 35, restBottom = 84, titleEnd = 0, docHeight = root.scrollHeight;

    const measure = () => {
      const y = window.scrollY, barH = phone.matches ? BAR.phone : BAR.wide;
      const h1 = document.querySelector(".h-page-h1");
      titleEnd = h1 ? h1.getBoundingClientRect().bottom + y - barH : 0;
      if (fixed) return; /* the next two only read true while the header is in the page */
      const nm = hd.querySelector(".h-nm");
      if (nm) { const r = nm.getBoundingClientRect(); hand = Math.max(0, Math.round(r.top + y - (barH - r.height) / 2)); }
      restBottom = hd.getBoundingClientRect().bottom + y;
    };
    const art = hd.classList.contains("h-art");
    let leaving = false;
    /** On a case study the hidden bar waits just above the top edge, so its progress line stays on the edge while you read. */
    const parked = () => art && last > restBottom;
    const fix = (on: boolean) => {
      if (fixed === on) return;
      fixed = on;
      if (on) {
        box.style.height = `${box.offsetHeight}px`;
        /* `h-snap`: jump to above the edge. Without it the header would slide there from its place in the page. */
        hd.classList.add("h-snap", "h-fix");
        void hd.offsetWidth;
        hd.classList.remove("h-snap");
      } else {
        hd.classList.remove("h-fix", "h-in");
        box.style.height = "";
        setMenu(false);
      }
    };
    const reveal = () => {
      window.clearTimeout(timer);
      leaving = false;
      shown = true;
      fix(true);
      hd.classList.add("h-in");
    };
    const leave = () => {
      shown = false;
      leaving = true;
      hd.classList.remove("h-in");
      setMenu(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { leaving = false; if (!shown && !parked()) fix(false); }, reduce.matches ? 0 : 280);
    };
    const onScroll = () => {
      const y = Math.max(0, window.scrollY), d = y - last;
      last = y;
      const h = root.scrollHeight, shifted = h !== docHeight;
      docHeight = h;
      if (shifted) measure();
      hd.style.setProperty("--h-p", Math.min(1, y / Math.max(1, h - window.innerHeight)).toFixed(4));
      /* Only a case study has a title to show (`h-art`); other pages keep the name. */
      hd.classList.toggle("h-ctx", art && titleEnd > 0 && y > titleEnd);
      if (y <= hand) { run = 0; shown = false; leaving = false; window.clearTimeout(timer); fix(false); return; }
      hd.style.setProperty("--h-band", Math.max(0, Math.min(1, (y - hand) / 40)).toFixed(2));
      /* Hidden, and not mid-slide: wait above the edge on a case study, or back in the page everywhere else. */
      if (!shown && !leaving) fix(parked());
      /* A late image that changes the page's height moves the scroll position too. That is not the reader scrolling. */
      if (shifted) return;
      if (d && Math.sign(d) !== Math.sign(run)) run = 0;
      run += d;
      if (run > LEAVE_AFTER && shown) leave();
      /* Only once the resting header is fully off screen: nearer the top it is about to arrive anyway. */
      else if (run < -RETURN_AFTER && !shown && y > restBottom) reveal();
    };
    /* Tabbing into the bar while it waits above the edge brings it down, so focus is never on something unseen. */
    const onFocus = () => { if (fixed && !shown) reveal(); };
    const onResize = () => { window.clearTimeout(timer); shown = false; leaving = false; run = 0; fix(false); measure(); onScroll(); };

    measure();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onResize);
    hd.addEventListener("focusin", onFocus);
    return () => {
      window.clearTimeout(timer);
      hd.removeEventListener("focusin", onFocus);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onResize);
      fix(false);
    };
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => { if (!bar.current?.contains(e.target as Node)) setMenu(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("mousedown", onDown); window.removeEventListener("keydown", onKey); };
  }, [menu]);

  return (
    <div className="h-hdw" ref={wrap}>
      <header className={where ? "h-hd h-art" : "h-hd"} ref={bar}>
        <a className="h-nm" href="/" aria-label={name}>
          <span className="h-nm-full">{name}</span>
          <span className="h-nm-ac" aria-hidden="true">{initials}</span>
        </a>
        {where && (
          <span className="h-where">
            <a href={where.section.href}>{where.section.label}</a>
            <i aria-hidden="true">/</i>
            <b>{where.title}</b>
          </span>
        )}
        <nav>
          {links.map((l) => (
            <a key={l.href} href={l.href} aria-current={where && l.href === where.section.href ? "true" : undefined}>{l.label}</a>
          ))}
          <span className="h-ctl">
            <CommandPalette items={palette} />
            <span className="h-split">
              <button type="button" aria-label="Toggle light or dark" title="Flip light and dark" onClick={(e) => flipTheme(e.currentTarget)}>☾</button>
              <ThemeMenu />
            </span>
            <button type="button" className="h-menu" aria-expanded={menu} aria-controls="h-sheet" onClick={() => setMenu((v) => !v)}>Menu</button>
          </span>
        </nav>
        <div className="h-sheet" id="h-sheet" data-open={menu}>
          {links.map((l) => (
            <a key={l.href} href={l.href} aria-current={where && l.href === where.section.href ? "true" : undefined}>{l.label}<span aria-hidden="true">→</span></a>
          ))}
        </div>
        {where && <i className="h-prog" aria-hidden="true" />}
      </header>
    </div>
  );
}
