"use client";

import { useEffect, useState } from "react";
import { SECTION_LAYOUTS, type SectionLayout } from "@/content/home";
import { DEV_TOOLS } from "@/lib/dev";
import { useDevTools } from "@/components/DevSwitch";

/**
 * TEMPORARY, development only. Lets each home section be viewed in any of its
 * layouts. In development the section renders every layout; this flips
 * `data-layout` on it and remembers the choice in this browser. The buttons
 * show only after the corner button (components/DevSwitch.tsx) is pressed; a
 * saved choice applies either way. The live site has neither and always shows
 * the layout named in `content/home.ts`. Delete this file and the extra
 * layouts once a layout is chosen.
 */
export function LayoutSwitch({ id, initial }: { id: string; initial: SectionLayout }) {
  const key = `ac-layout-${id}`;
  const [cur, setCur] = useState<SectionLayout>(initial);
  const on = useDevTools();
  useEffect(() => {
    if (!DEV_TOOLS) return;
    let v = initial;
    try { const s = localStorage.getItem(key) as SectionLayout | null; if (s && SECTION_LAYOUTS.includes(s)) v = s; } catch {}
    setCur(v);
    document.getElementById(id)?.setAttribute("data-layout", v);
  }, [id, initial, key]);
  function pick(v: SectionLayout) {
    setCur(v);
    document.getElementById(id)?.setAttribute("data-layout", v);
    try { localStorage.setItem(key, v); } catch {}
  }
  if (!on) return null;
  return (
    <span className="h-sw" title="Temporary: this section's layout">
      {SECTION_LAYOUTS.map((l) => (
        <button key={l} type="button" aria-pressed={cur === l} onClick={() => pick(l)}>{l === "compact" ? "compact" : l}</button>
      ))}
    </span>
  );
}
