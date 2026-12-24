"use client";

import { CommandPalette } from "@/components/CommandPalette";
import { ThemeMenu } from "@/components/ThemeMenu";
import { flipMode } from "@/lib/themes";
import type { PaletteItem } from "@/lib/nav";

export type HeaderLink = { label: string; href: string };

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

/** One row: the name on the left, the nav and controls on the right, a hairline under. The A lives in the footer. */
export function Header({ name, links, palette }: { name: string; links: HeaderLink[]; palette: PaletteItem[] }) {
  return (
    <header className="h-hd">
      <a className="h-nm" href="/">{name}</a>
      <nav>
        {links.map((l) => (
          <a key={l.href} href={l.href}>{l.label}</a>
        ))}
        <span className="h-ctl">
          <CommandPalette items={palette} />
          <span className="h-split">
            <button type="button" aria-label="Toggle light or dark" title="Flip light and dark" onClick={(e) => flipTheme(e.currentTarget)}>☾</button>
            <ThemeMenu />
          </span>
        </span>
      </nav>
    </header>
  );
}
