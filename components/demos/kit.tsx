"use client";

import { useEffect, useState } from "react";
import "./demo.css";

/** The card every working piece sits in: a mono label, an optional hint, then the piece. */
export function Panel({ label = "Working piece", hint, className, children }: { label?: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className ? `demo ${className}` : "demo"}>
      <div className="demo-hd">
        <span className="demo-k">{label}</span>
        {hint && <span className="demo-hint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export type SegOption<T extends string> = { value: T; label: string };

/** A segmented switch: one pressed button per group. */
export function Seg<T extends string>({ label, options, value, onChange }: { label: string; options: SegOption<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="demo-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** True when the visitor asked for less motion. */
export function useReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

/** A number that changes whenever the theme or accent changes, so canvas pieces can redraw in the new colors. */
export function useThemeVersion(): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    const mo = new MutationObserver(() => setV((x) => x + 1));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-a", "data-theme"] });
    return () => mo.disconnect();
  }, []);
  return v;
}
