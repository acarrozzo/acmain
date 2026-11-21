"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Panel, Seg, useReducedMotion } from "./kit";
import "./module-homepage.css";

/**
 * The 2020 homepage module system as a miniature: each news day is a different
 * stack of the same slots. Layout names come from the slot renderer in the nddsx
 * rebuild; liveUpdates and electionResults stand in for event modules it lacks.
 */

type Day = "quiet" | "storm" | "election";
type SlotId = "trending" | "live" | "results" | "top" | "tv" | "games" | "basic";
type Pick = "num" | "photo";
type TopSize = "std" | "compact" | "grown";

type Front = {
  label: string;
  clock: string;
  temp: string;
  trending: string[];
  top: { size: TopSize; lead: string; dek?: string; list: string[] };
  basic: { head: string; compact: boolean; items: string[] };
  tv: string;
  note: string;
};

type Ghost = { slot: SlotId; day: Day; top: number; left: number; width: number; height: number };
type Snapshot = { rects: Map<SlotId, DOMRect>; height: number };

const STACK: Record<Day, SlotId[]> = {
  quiet: ["trending", "top", "tv", "games", "basic"],
  storm: ["trending", "live", "top", "tv", "basic", "games"],
  election: ["trending", "results", "top", "basic", "tv"],
};

const LAYOUT: Record<SlotId, string> = {
  trending: "trending",
  live: "liveUpdates",
  results: "electionResults",
  top: "pageTop6",
  tv: "newsdayTV",
  games: "gamesPromo",
  basic: "basic4",
};

const EVERYDAY = [
  "Oyster Bay clam beds reopen after a two-year cleanup",
  "Patchogue opens a pocket park on Main Street",
  "Farmingdale robotics team heads to the state final",
  "Montauk Point adds evening lighthouse tours",
];

const FRONT: Record<Day, Front> = {
  quiet: {
    label: "Quiet Tuesday",
    clock: "Tue 8:05 AM",
    temp: "61°",
    trending: ["Beach parking", "LIRR schedule", "HS football"],
    top: {
      size: "std",
      lead: "Huntington weighs a later first bell for its high schools",
      dek: "A board vote next month would move the start to 8:30.",
      list: [
        "Jones Beach boardwalk repairs finish a month early",
        "A Ronkonkoma bakery's rye draws a Saturday line",
        "Port Jefferson ferry adds a late Friday crossing",
        "Smithtown library lends out telescopes",
      ],
    },
    basic: { head: "Long Island", compact: false, items: EVERYDAY },
    tv: "A Sag Harbor boat shop that still builds by hand",
    note: "The everyday stack: top stories, video and games, then four more stories.",
  },
  storm: {
    label: "Storm coming",
    clock: "Sun 4:30 PM",
    temp: "48°",
    trending: ["Storm tracker", "Outage map", "School closings"],
    top: {
      size: "compact",
      lead: "Nine school districts plan early dismissal Monday",
      list: ["What to do if the power goes out", "Where the flood risk is highest tonight", "How to report a downed line"],
    },
    basic: { head: "Long Island", compact: true, items: EVERYDAY },
    tv: "Live from the South Shore as the wind picks up",
    note: "Live updates take the top. Top stories and the everyday news shrink, and video stays up high.",
  },
  election: {
    label: "Election night",
    clock: "Tue 10:48 PM",
    temp: "47°",
    trending: ["Results", "Bay bond", "Turnout"],
    top: {
      size: "grown",
      lead: "Long Island turnout runs high as the polls close",
      dek: "Lines ran past closing time at a dozen polling places, election officials said.",
      list: ["District 4 Senate race tightens late", "Why some results will take days", "Photos: election night across Long Island"],
    },
    basic: {
      head: "Election",
      compact: false,
      items: [
        "What the bay bond means for your tax bill",
        "First-time voters turn out in Hempstead",
        "A poll worker's 16-hour day in Riverhead",
        "Map: how each town voted",
      ],
    },
    tv: "Our live election show, with results as they come in",
    note: "Live results take the top. The lead story grows, video moves down, and games come off.",
  },
};

const DAYS: { value: Day; label: string }[] = (Object.keys(FRONT) as Day[]).map((d) => ({ value: d, label: FRONT[d].label }));

const GAMES: [string, string][] = [
  ["Play today's", "Crossword"],
  ["Play the", "Word game"],
  ["Sign up for", "Text alerts"],
];

const UPDATES: [string, string][] = [
  ["4:25 PM", "Suffolk opens three warming centers"],
  ["4:10 PM", "Trains run less often after 8 PM"],
  ["3:52 PM", "Coastal flood warning extends into Tuesday"],
  ["3:30 PM", "Crews stage bucket trucks in Hauppauge"],
];

const TRACK: [string, string][] = [
  ["Gusts", "55 mph"],
  ["Rain", "2 to 3 in"],
  ["Peak", "2 AM"],
];

const RACES: { race: string; a: [string, number]; b: [string, number] }[] = [
  { race: "County executive", a: ["Okafor", 54], b: ["Lindgren", 46] },
  { race: "State Senate, District 4", a: ["Petrakis", 51], b: ["Doyle", 49] },
  { race: "Prop 1, bay cleanup bond", a: ["Yes", 63], b: ["No", 37] },
];

const AB = ["Beach parking rises $2 next summer", "A Bay Shore diner turns 70", "Where to see fall color on the North Fork"];

const MOVE = 460;
const FADE = 220;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function Thumb({ v }: { v: number }) {
  return <span className={`mh-th mh-th-${v % 4}`} aria-hidden="true" />;
}

function Modhead({ children, meta }: { children: ReactNode; meta?: string }) {
  return (
    <div className="mh-mh">
      <span>{children}</span>
      {meta && <small>{meta}</small>}
    </div>
  );
}

function Trending({ f }: { f: Front }) {
  return (
    <div className="mh-trend">
      <span className="mh-temp">{f.temp}</span>
      <b>Trending</b>
      <span className="mh-trend-ls">
        {f.trending.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </span>
    </div>
  );
}

function TopStories({ f }: { f: Front }) {
  const { size, lead, dek, list } = f.top;
  return (
    <>
      <Modhead>Top stories</Modhead>
      <div className="mh-top" data-size={size}>
        <div className="mh-lead">
          <Thumb v={0} />
          <div className="mh-lead-tx">
            <span className="mh-h">{lead}</span>
            {dek && <span className="mh-dek">{dek}</span>}
          </div>
        </div>
        <div className="mh-list">
          {list.map((h, i) => (
            <div key={h} className="mh-li">
              {size === "grown" && <Thumb v={i + 1} />}
              <span className="mh-h">{h}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Basic({ f }: { f: Front }) {
  return (
    <>
      <Modhead>{f.basic.head}</Modhead>
      <div className="mh-cards" data-size={f.basic.compact ? "compact" : "std"}>
        {f.basic.items.map((h, i) => (
          <div key={h} className="mh-card">
            {!f.basic.compact && <Thumb v={i + 2} />}
            <span className="mh-h">{h}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function Tv({ f }: { f: Front }) {
  return (
    <div className="mh-tv">
      <div className="mh-tv-hd">
        <span className="mh-tv-logo">TV</span>
        <span>Streaming now</span>
      </div>
      <div className="mh-tv-bd">
        <span className="mh-tv-media">
          <Thumb v={3} />
          <span className="mh-play" aria-hidden="true" />
        </span>
        <span className="mh-dek">{f.tv}</span>
      </div>
    </div>
  );
}

function Games() {
  return (
    <div className="mh-games">
      {GAMES.map(([eyebrow, title]) => (
        <div key={title} className="mh-g">
          <span>{eyebrow}</span>
          <b>{title}</b>
        </div>
      ))}
    </div>
  );
}

function LiveUpdates() {
  return (
    <>
      <Modhead meta="Updated 4:25 PM">
        <span className="mh-live">Live</span> Nor&apos;easter updates
      </Modhead>
      <div className="mh-storm">
        <div className="mh-ups">
          {UPDATES.map(([time, text]) => (
            <div key={time} className="mh-up">
              <time>{time}</time>
              <span>{text}</span>
            </div>
          ))}
        </div>
        <div className="mh-track">
          <span className="mh-track-k">Storm tracker</span>
          <svg viewBox="0 0 160 84" aria-hidden="true">
            <path className="mh-land" d="M4 34 C30 29 70 26 110 23 L149 11 Q154 11 151 15 L120 27 L155 22 Q159 24 155 27 L114 36 C80 41 40 47 7 49 Q1 42 4 34 Z" />
            <path className="mh-path-past" d="M8 84 C24 80 40 76 58 72" />
            <path className="mh-path-next" d="M58 72 C90 66 120 60 156 50" />
            <circle className="mh-ring" cx="58" cy="72" r="18" />
            <circle className="mh-ring" cx="58" cy="72" r="10" />
            <circle className="mh-eye" cx="58" cy="72" r="4" />
          </svg>
          <div className="mh-stats">
            {TRACK.map(([k, v]) => (
              <span key={k}>
                <small>{k}</small>
                {v}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function Results() {
  return (
    <>
      <Modhead meta="62% reporting">
        <span className="mh-live">Live</span> Sample results
      </Modhead>
      <div className="mh-races">
        {RACES.map(({ race, a, b }) => (
          <div key={race} className="mh-race">
            <span className="mh-race-n">{race}</span>
            <span className="mh-bar" role="img" aria-label={`${a[0]} ${a[1]} percent, ${b[0]} ${b[1]} percent`}>
              <span style={{ width: `${a[1]}%` }} />
            </span>
            <span className="mh-vote">
              <b>
                {a[0]} {a[1]}%
              </b>
              <span>
                {b[0]} {b[1]}%
              </span>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

function SlotBody({ slot, day }: { slot: SlotId; day: Day }) {
  const f = FRONT[day];
  switch (slot) {
    case "trending":
      return <Trending f={f} />;
    case "live":
      return <LiveUpdates />;
    case "results":
      return <Results />;
    case "top":
      return <TopStories f={f} />;
    case "tv":
      return <Tv f={f} />;
    case "games":
      return <Games />;
    case "basic":
      return <Basic f={f} />;
  }
}

function AbTest() {
  const [pick, setPick] = useState<Pick | null>(null);
  const out = (v: Pick) => (pick ? (v === "photo" ? "up" : "down") : undefined);
  return (
    <div className="mh-ab">
      <div className="mh-ab-hd">
        <span className="mh-ab-k">A/B test</span>
        <p className="mh-q">Which headline list got more clicks?</p>
      </div>
      <div className="mh-vs" role="group" aria-label="Headline list variants">
        <button type="button" className="mh-var" aria-pressed={pick === "num"} data-out={out("num")} onClick={() => setPick("num")}>
          <span className="mh-var-k">
            A · Numbered{pick === "num" && <span className="mh-mine"> · Your pick</span>}
          </span>
          <span className="mh-rows">
            {AB.map((h, i) => (
              <span key={h} className="mh-row">
                <span className="mh-num">{i + 1}</span>
                <span>{h}</span>
              </span>
            ))}
          </span>
          {pick && (
            <span className="mh-out">
              <span aria-hidden="true">↓ </span>Fewer clicks
            </span>
          )}
        </button>
        <button type="button" className="mh-var" aria-pressed={pick === "photo"} data-out={out("photo")} onClick={() => setPick("photo")}>
          <span className="mh-var-k">
            B · With photos{pick === "photo" && <span className="mh-mine"> · Your pick</span>}
          </span>
          <span className="mh-rows">
            {AB.map((h, i) => (
              <span key={h} className="mh-row mh-row-ph">
                <Thumb v={i + 1} />
                <span>{h}</span>
              </span>
            ))}
          </span>
          {pick && (
            <span className="mh-out">
              <span aria-hidden="true">↑ </span>More clicks · Shipped
            </span>
          )}
        </button>
      </div>
      <div className="mh-reveal" aria-live="polite">
        {pick ? (
          <>
            <p>
              {pick === "photo" ? "Right. " : "Not this one. "}
              Numbers lowered click-through and photos raised it. We shipped the photos.
            </p>
            <button type="button" className="demo-btn" onClick={() => setPick(null)}>
              Reset
            </button>
          </>
        ) : (
          <p>Pick one to see the result.</p>
        )}
      </div>
    </div>
  );
}

export function ModuleHomepage() {
  const [day, setDay] = useState<Day>("quiet");
  const [sys, setSys] = useState(false);
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const reduce = useReducedMotion();
  const grid = useRef<HTMLDivElement>(null);
  const els = useRef(new Map<SlotId, HTMLDivElement>());
  const before = useRef<Snapshot | null>(null);

  const choose = (next: Day) => {
    if (next === day) {
      return;
    }
    const g = grid.current;
    if (reduce || !g) {
      setGhosts([]);
      setDay(next);
      return;
    }
    const box = g.getBoundingClientRect();
    const rects = new Map<SlotId, DOMRect>();
    els.current.forEach((el, id) => {
      rects.set(id, el.getBoundingClientRect());
    });
    before.current = { rects, height: box.height };
    setGhosts(
      STACK[day]
        .filter((id) => !STACK[next].includes(id))
        .flatMap((id) => {
          const r = rects.get(id);
          return r ? [{ slot: id, day, top: r.top - box.top, left: r.left - box.left, width: r.width, height: r.height }] : [];
        }),
    );
    setDay(next);
  };

  useLayoutEffect(() => {
    const snap = before.current;
    const g = grid.current;
    before.current = null;
    if (!snap || !g) {
      return;
    }
    const timing = { duration: MOVE, easing: EASE };
    g.getAnimations().forEach((a) => a.cancel());
    els.current.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));

    const height = g.getBoundingClientRect().height;
    if (Math.abs(height - snap.height) > 1) {
      g.animate([{ height: `${snap.height}px` }, { height: `${height}px` }], timing);
    }
    els.current.forEach((el, id) => {
      const was = snap.rects.get(id);
      if (!was) {
        el.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { ...timing, delay: 120, fill: "backwards" });
        return;
      }
      const now = el.getBoundingClientRect();
      const dx = was.left - now.left;
      const dy = was.top - now.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], timing);
      }
    });
    g.querySelectorAll<HTMLElement>("[data-ghost]").forEach((el) => {
      el.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.97)" }], { duration: FADE, easing: "ease-out", fill: "forwards" });
    });
    const t = window.setTimeout(() => setGhosts([]), FADE);
    return () => window.clearTimeout(t);
  }, [day]);

  const stack = STACK[day];

  return (
    <Panel className={sys ? "mh mh-sys" : "mh"} hint="Invented headlines and sample numbers">
      <div className="demo-bar">
        <Seg label="News day" value={day} onChange={choose} options={DAYS} />
        <button type="button" className="demo-btn mh-sw" aria-pressed={sys} onClick={() => setSys((v) => !v)}>
          <span className="mh-knob" aria-hidden="true" />
          Show modules
        </button>
      </div>

      <div className="mh-page" role="group" aria-label={`Miniature homepage, ${FRONT[day].label}`}>
        <div className="mh-mast">
          <span className="mh-logo" aria-hidden="true" />
          <span className="mh-nav" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span className="mh-clock">{FRONT[day].clock}</span>
        </div>
        <div className="mh-grid" data-day={day} ref={grid}>
          {stack.map((slot, i) => (
            <div
              key={slot}
              data-slot={slot}
              className={`mh-mod mh-mod-${slot}`}
              ref={(el) => {
                if (el) {
                  els.current.set(slot, el);
                }
                return () => {
                  els.current.delete(slot);
                };
              }}
            >
              <span className="mh-tag">
                <b>{String(i + 1).padStart(2, "0")}</b> {LAYOUT[slot]}
              </span>
              <div className="mh-in">
                <SlotBody slot={slot} day={day} />
              </div>
            </div>
          ))}
          {ghosts.map((g) => (
            <div
              key={`ghost-${g.slot}`}
              data-ghost=""
              className={`mh-mod mh-mod-${g.slot} mh-ghost`}
              style={{ top: g.top, left: g.left, width: g.width, height: g.height }}
              aria-hidden="true"
              inert
            >
              <div className="mh-in">
                <SlotBody slot={g.slot} day={g.day} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="demo-note mh-note" aria-live="polite">
        {FRONT[day].note}
        {sys && <span className="mh-stack">Slots, top to bottom: {stack.map((s) => LAYOUT[s]).join(", ")}</span>}
      </p>

      <AbTest />
    </Panel>
  );
}
