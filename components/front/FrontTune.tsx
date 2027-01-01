"use client";

import { useCallback, useEffect, useState } from "react";
import { DEV_TOOLS } from "@/lib/dev";
import { useDevTools } from "@/components/DevSwitch";

/**
 * TRIAL (30 Dec 2026), development only: a bar for trying a front's options in place: how its top is
 * set and worded, how the three-column lockup draws its side pieces, and how much room the top item
 * takes. In development the front draws every option and this flips an attribute on `main.front` to show one. Picks are kept in this
 * browser only; nothing is written to the content files. The dot marks what content/fronts.ts says today.
 * A pick holds only while content/fronts.ts still names the option it was made against: when that file
 * changes an option, the page shows the new one and not a pick left over from before.
 *
 * It shows only after the corner button (components/DevSwitch.tsx) is pressed; saved picks apply either
 * way. The live site has neither and draws only what content/fronts.ts names. Once the picks are settled
 * they move into that file, and this file, the unused options and the `.f-tune` rules go.
 */
export type TuneOption = { id: string; label: string };
export type TuneGroup = {
  /** The attribute on `main.front` this group sets: `data-<key>`. */
  key: string;
  label: string;
  options: TuneOption[];
  /** What content/fronts.ts says. */
  initial: string;
};

const STORE = "ac-front";
type Saved = Record<string, Record<string, string>>;
/** Where a group's pick is kept: under its key and the option content/fronts.ts named when the pick was made. */
const slot = (g: TuneGroup) => `${g.key}@${g.initial}`;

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

function show(groups: TuneGroup[], picks: Record<string, string>) {
  const main = document.querySelector<HTMLElement>("main.front");
  if (!main) return;
  for (const g of groups) main.setAttribute(`data-${g.key}`, picks[g.key] ?? g.initial);
}

export function FrontTune({ page, groups }: { page: string; groups: TuneGroup[] }) {
  const on = useDevTools();
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!DEV_TOOLS) return;
    const all = load();
    const next: Record<string, string> = {};
    for (const g of groups) {
      const v = all[page]?.[slot(g)];
      if (v && g.options.some((o) => o.id === v)) next[g.key] = v;
    }
    setPicks(next);
    show(groups, next);
    // The groups come from the server and do not change while the page is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const pick = useCallback((g: TuneGroup, id: string) => {
    setPicks((cur) => {
      const next = { ...cur, [g.key]: id };
      const all = load();
      all[page] = { ...all[page], [slot(g)]: id };
      save(all);
      show(groups, next);
      return next;
    });
    setNote("");
  }, [groups, page]);

  const reset = () => {
    const all = load();
    delete all[page];
    save(all);
    setPicks({});
    show(groups, {});
    setNote("");
  };

  const copy = async () => {
    const lines = groups.map((g) => {
      const id = picks[g.key] ?? g.initial;
      return `${g.label}: ${g.options.find((o) => o.id === id)?.label ?? id}${id === g.initial ? "" : " (changed)"}`;
    });
    const text = `Front picks · ${window.location.pathname}\n${lines.join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setNote("Copied");
    } catch {
      setNote(text);
    }
  };

  if (!DEV_TOOLS || !on) return null;
  return (
    <div className="tune f-tune" role="group" aria-label="Options for this front (trial)">
      {groups.map((g) => (
        <span key={g.key} className="f-tune-row">
          <b>{g.label}</b>
          <span className="tune-g">
            {g.options.map((o) => (
              <button key={o.id} type="button" className={o.id === g.initial ? "rec" : undefined} aria-pressed={(picks[g.key] ?? g.initial) === o.id} onClick={() => pick(g, o.id)}>
                {o.label}
              </button>
            ))}
          </span>
        </span>
      ))}
      <span className="f-tune-row f-tune-end">
        <span className="tune-g">
          <button type="button" onClick={copy}>Copy picks</button>
          <button type="button" onClick={reset}>Reset</button>
        </span>
        {note && (note === "Copied" ? <i>Copied</i> : <textarea readOnly rows={4} value={note} onFocus={(e) => e.currentTarget.select()} />)}
      </span>
    </div>
  );
}
