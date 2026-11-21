"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, Ref } from "react";
import { Panel, Seg, useReducedMotion } from "./kit";
import "./rulebook-phone.css";

/**
 * QuickFrame AI on a phone, after Mobile Nav v2, as a simplified model. It opens
 * with a sheet up and the three rules labeled, so the point is visible before
 * anyone taps. Details and Create open as sheets. Back closes an open sheet in
 * one press, however far you browsed inside it. Explore's gallery tabs add a
 * Back step; filters and search update the link in place and add none. Before
 * puts back the proof of concept's inconsistency: one sheet closed only with a
 * drag, the next only with Back. The 50 px drag threshold matches the shipped
 * bottom sheet.
 */

type Mode = "rules" | "poc";
type PageId = "explore" | "projects" | "assets";
type ChipId = "all" | "tv" | "social" | "projects" | "brands" | "image" | "video" | "audio";
type Shape = "square" | "wide" | "tall" | "audio";
type Via = "drag" | "handle" | "x" | "back" | "escape" | "outside";
type Loc = { page: PageId; chip: ChipId; q: string; edited: boolean };
type Detail = { kind: "detail"; id: number; chip: ChipId; index: number; moves: number; addr: string | null };
type Create = { kind: "create"; id: number; chip: ChipId };
type More = { kind: "more"; id: number };
type Sheet = Detail | Create | More;
type SheetInput = Omit<Detail, "id"> | Omit<Create, "id"> | Omit<More, "id">;

const DRAG_CLOSE = 50;

const TITLE: Record<PageId, string> = { explore: "Explore", projects: "Projects", assets: "Assets" };
const CHIPS: Record<PageId, ChipId[]> = {
  explore: ["all", "tv", "social"],
  projects: ["projects", "brands"],
  assets: ["image", "video", "audio"],
};
const START: Record<PageId, ChipId> = { explore: "all", projects: "projects", assets: "image" };
const HOME: Loc = { page: "explore", chip: "all", q: "", edited: false };
const CHIP_LABEL: Record<ChipId, string> = {
  all: "All",
  tv: "TV",
  social: "Social",
  projects: "Projects",
  brands: "Brands",
  image: "Images",
  video: "Videos",
  audio: "Audio",
};
const PLACE: Record<ChipId, string> = {
  all: "Explore",
  tv: "TV",
  social: "Social",
  projects: "Projects",
  brands: "Brands",
  image: "Assets",
  video: "Assets",
  audio: "Assets",
};
const CREATE: Record<ChipId, string> = {
  all: "Create project",
  tv: "Create ad",
  social: "Create for social",
  projects: "Create project",
  brands: "Create brand",
  image: "Add asset",
  video: "Add asset",
  audio: "Add asset",
};
const OPTIONS: Record<string, string[]> = {
  "Create project": ["From a prompt", "From a product URL", "Blank project"],
  "Create ad": ["Product to Video", "CTV commercials", "Meta to TV"],
  "Create for social": ["From a prompt", "From a product URL", "Blank project"],
  "Create brand": ["Brand name", "Website"],
  "Add asset": ["Upload", "Generate"],
};
const MORE_ROWS = ["Search", "Notifications", "Shared with me", "Help"];

const GRID: Record<ChipId, { shape: Shape; items: [string, string][] }> = {
  all: {
    shape: "square",
    items: [
      ["Neon drift", "Effect"],
      ["Paper cut", "Style"],
      ["Slow pan", "Effect"],
      ["Glass bloom", "Effect"],
      ["Bold type", "Style"],
      ["Soft focus", "Effect"],
    ],
  },
  tv: {
    shape: "wide",
    items: [
      ["Kitchen launch", "Style"],
      ["Weekend sale", "Style"],
      ["Night drive", "Style"],
      ["Fresh start", "Style"],
      ["Big reveal", "Effect"],
      ["Home tour", "Style"],
    ],
  },
  social: {
    shape: "tall",
    items: [
      ["Unbox it", "Style"],
      ["Morning loop", "Effect"],
      ["Swipe up", "Effect"],
      ["Tiny wins", "Style"],
      ["Shop the look", "Style"],
      ["Quick recap", "Effect"],
    ],
  },
  projects: {
    shape: "wide",
    items: [
      ["Spring promo", "Project"],
      ["Summer sale", "Project"],
      ["Holiday spot", "Project"],
      ["Brand film", "Project"],
    ],
  },
  brands: {
    shape: "square",
    items: [
      ["Northwind", "Brand"],
      ["Bluebird", "Brand"],
      ["Fernway", "Brand"],
      ["Orbit", "Brand"],
    ],
  },
  image: {
    shape: "square",
    items: [
      ["Logo mark", "Image"],
      ["Product shot", "Image"],
      ["Storefront", "Image"],
      ["Team photo", "Image"],
    ],
  },
  video: {
    shape: "wide",
    items: [
      ["Intro clip", "Video"],
      ["B-roll 04", "Video"],
      ["Product spin", "Video"],
      ["Logo sting", "Video"],
      ["Street walk", "Video"],
      ["Outro", "Video"],
    ],
  },
  audio: {
    shape: "audio",
    items: [
      ["Upbeat bed", "Audio"],
      ["Voiceover A", "Audio"],
      ["Calm piano", "Audio"],
      ["Whoosh", "Audio"],
    ],
  },
};

const ICONS = {
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM20 20l-4-4",
  explore: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM15.5 8.5l-2 5l-5 2l2-5z",
  projects: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  assets: "M4 5h16v14H4zM4 16l5-5l4 4l3-3l4 4M15.5 9h.01",
  more: "M4 7h16M4 12h16M4 17h16",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  back: "M15 5l-7 7l7 7",
} as const;

const BARS = [5, 11, 8, 15, 6, 12, 9, 14, 5, 10, 7, 13, 6, 9];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const isGallery = (chip: ChipId) => CHIPS.explore.includes(chip);
const pocWay = (s: Sheet): "drag" | "back" => (s.kind === "detail" ? "back" : "drag");
/** The sheet both versions open on, so each shows its point before anyone taps. */
const FIRST: Omit<Detail, "id"> = { kind: "detail", chip: "all", index: 0, moves: 0, addr: null };
const OPENING: Record<Mode, string> = {
  rules: "Neon drift is open. Drag it down, tap X or press Back.",
  poc: "Before. This sheet only closes with Back. Create only closes with a drag.",
};
const onlyWay = (s: Sheet) => (pocWay(s) === "drag" ? "This sheet only closes with a drag." : "This sheet only closes with Back.");
const LEAD: Record<Via, string> = { drag: "A drag", handle: "The handle", x: "X", back: "Back", escape: "Escape", outside: "A tap outside" };

function linkFor(loc: Loc): string {
  const p = new URLSearchParams();
  if (loc.page === "explore" && loc.chip !== "all") {
    p.set("tab", loc.chip);
  }
  if (loc.page === "projects" && loc.chip === "brands") {
    p.set("tab", "brands");
  }
  if (loc.page === "assets") {
    p.set("type", loc.chip);
  }
  if (loc.q) {
    p.set("q", loc.q);
  }
  const path = loc.page === "explore" ? "/" : `/${loc.page}`;
  const qs = p.toString();
  return qs ? `${path}?${qs}` : path;
}

function sheetTitle(s: Sheet): string {
  if (s.kind === "detail") {
    return GRID[s.chip].items[s.index]?.[0] ?? "";
  }
  if (s.kind === "create") {
    return CREATE[s.chip];
  }
  return "More";
}

function closedMsg(s: Sheet, via: Via): string {
  const lead = LEAD[via];
  if (s.kind === "detail" && s.moves > 0 && (via === "back" || via === "escape")) {
    return `${lead} closed the sheet in one press, not one per item.`;
  }
  return `${lead} closed the sheet. The page is as you left it.`;
}

function Icon({ name, size = 16 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

function Thumb({ shape, tone, big = false }: { shape: Shape; tone: number; big?: boolean }) {
  const style = { "--rp-t": `${4 + (tone % 3) * 5}%`, "--rp-a": `${130 + (tone % 4) * 25}deg` } as CSSProperties;
  return (
    <span className={big ? `rp-thumb rp-${shape} rp-thumb-big` : `rp-thumb rp-${shape}`} style={style} aria-hidden="true">
      {shape === "audio" && (
        <svg viewBox="0 0 56 20" fill="currentColor">
          {BARS.map((h, i) => (
            <rect key={i} x={i * 4} y={(20 - h) / 2} width="2" height={h} rx="1" />
          ))}
        </svg>
      )}
    </span>
  );
}

function DetailBody({ sheet, onStep }: { sheet: Detail; onStep?: (delta: number) => void }) {
  const g = GRID[sheet.chip];
  return (
    <>
      <span className="rp-kind">{g.items[sheet.index]?.[1] ?? ""}</span>
      <Thumb shape={g.shape} tone={sheet.index} big />
      <span className="rp-lines" aria-hidden="true">
        <i />
        <i />
      </span>
      {isGallery(sheet.chip) && (
        <div className="rp-steps">
          <button type="button" className="rp-step" aria-label="Previous item" onClick={() => onStep?.(-1)}>
            Prev
          </button>
          <span>
            {sheet.index + 1} of {g.items.length}
          </span>
          <button type="button" className="rp-step" aria-label="Next item" onClick={() => onStep?.(1)}>
            Next
          </button>
        </div>
      )}
    </>
  );
}

type SheetPanelProps = {
  sheet: Sheet;
  mode: Mode;
  tag: string | null;
  panelRef?: Ref<HTMLDivElement>;
  leaving?: { from: number; onDone: () => void };
  onClose?: (via: Via, from?: number) => void;
  onStep?: (delta: number) => void;
  onSay?: (msg: string) => void;
};

function SheetPanel({ sheet, mode, tag, panelRef, leaving, onClose, onStep, onSay }: SheetPanelProps) {
  const [dy, setDy] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ id: number; y0: number; moved: boolean; onGrab: boolean } | null>(null);
  const draggable = mode === "rules" || pocWay(sheet) === "drag";
  const hasX = mode === "rules";
  const title = sheetTitle(sheet);

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (leaving || !draggable || e.button !== 0 || target.closest(".rp-x")) {
      return;
    }
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, y0: e.clientY, moved: false, onGrab: !!target.closest(".rp-grab") };
    setDragging(true);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) {
      return;
    }
    const next = Math.max(0, e.clientY - d.y0);
    if (next > 4) {
      d.moved = true;
    }
    setDy(next);
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) {
      return;
    }
    drag.current = null;
    setDragging(false);
    const dist = Math.max(0, e.clientY - d.y0);
    if (dist >= DRAG_CLOSE) {
      onClose?.("drag", dist);
      return;
    }
    setDy(0);
    if (d.moved) {
      onSay?.("Not far enough. The sheet snapped back.");
    } else if (d.onGrab) {
      onSay?.("Drag the handle down to close.");
    }
  };
  const cancel = () => {
    drag.current = null;
    setDragging(false);
    setDy(0);
  };

  const rows = sheet.kind === "create" ? (OPTIONS[CREATE[sheet.chip]] ?? []) : MORE_ROWS;
  const body =
    sheet.kind === "detail" ? (
      <DetailBody sheet={sheet} onStep={onStep} />
    ) : (
      <ul className="rp-opts">
        {rows.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    );

  const cls = ["rp-sheet", sheet.kind === "detail" ? "rp-sheet-tall" : "", dragging ? "rp-dragging" : ""].filter(Boolean).join(" ");
  const style = leaving ? ({ "--rp-from": `${leaving.from}px` } as CSSProperties) : dy ? { transform: `translateY(${dy}px)` } : undefined;

  return (
    <div
      ref={panelRef}
      className={cls}
      style={style}
      role="dialog"
      aria-label={title}
      onAnimationEnd={(e) => {
        if (leaving && e.target === e.currentTarget) {
          leaving.onDone();
        }
      }}
    >
      <div className={draggable ? "rp-sh-hd rp-can-drag" : "rp-sh-hd"} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}>
        {draggable && (
          <button
            type="button"
            className="rp-grab"
            aria-label="Drag handle. Press to close."
            onClick={(e) => {
              if (e.detail === 0) {
                onClose?.("handle");
              }
            }}
          >
            <span />
          </button>
        )}
        <div className="rp-sh-row">
          <p className="rp-sh-title">{title}</p>
          {hasX && (
            <button type="button" className="rp-x" aria-label="Close" onClick={() => onClose?.("x")}>
              <Icon name="close" size={14} />
            </button>
          )}
        </div>
      </div>
      {tag && <span className="rp-tag rp-tag-abs rp-tag-sheet">{tag}</span>}
      <div className="rp-sh-body">{body}</div>
    </div>
  );
}

export function RulebookPhone() {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>("rules");
  const [stack, setStack] = useState<Loc[]>([HOME]);
  const [kept, setKept] = useState<Record<PageId, ChipId>>(START);
  const [sheet, setSheet] = useState<Sheet | null>({ ...FIRST, id: 1 });
  const [leaving, setLeaving] = useState<{ sheet: Sheet; from: number } | null>(null);
  const [searching, setSearching] = useState(false);
  const [log, setLog] = useState(OPENING.rules);
  const [flash, setFlash] = useState(0);
  const seq = useRef(1);
  /** The piece opens with a sheet up; focus only moves into it once someone has used it. */
  const used = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const restore = useRef<HTMLElement | null>(null);
  const refocusSearch = useRef(false);

  const top = stack[stack.length - 1] ?? HOME;
  const label = CREATE[top.chip];
  const lastLabel = useRef(label);
  const sheetId = sheet?.id ?? 0;

  useEffect(() => {
    if (lastLabel.current !== label) {
      lastLabel.current = label;
      setFlash((n) => n + 1);
    }
  }, [label]);

  useEffect(() => {
    if (!used.current) {
      return;
    }
    if (sheetId) {
      const first = panelRef.current?.querySelector<HTMLElement>("button");
      first?.focus({ preventScroll: true });
      return;
    }
    const el = restore.current;
    restore.current = null;
    if (el?.isConnected) {
      el.focus({ preventScroll: true });
    }
  }, [sheetId]);

  useEffect(() => {
    if (!searching && refocusSearch.current) {
      refocusSearch.current = false;
      searchBtn.current?.focus();
    }
  }, [searching]);

  const push = (loc: Loc) => setStack((s) => [...s, loc]);
  const replaceTop = (loc: Loc) => setStack((s) => [...s.slice(0, -1), loc]);

  function openSheet(next: SheetInput, msg: string) {
    used.current = true;
    const active = document.activeElement;
    opener.current = active instanceof HTMLElement && rootRef.current?.contains(active) ? active : null;
    seq.current += 1;
    setLeaving(null);
    setSearching(false);
    setSheet({ ...next, id: seq.current });
    setLog(msg);
  }

  function closeSheet(via: Via, from = 0) {
    if (!sheet) {
      return;
    }
    used.current = true;
    const active = document.activeElement;
    restore.current = active instanceof Node && panelRef.current?.contains(active) ? opener.current : null;
    setLeaving(reduce ? null : { sheet, from });
    setSheet(null);
    setLog(closedMsg(sheet, via));
  }

  function back(via: "back" | "escape") {
    if (sheet) {
      if (mode === "poc" && pocWay(sheet) === "drag") {
        setLog(`${LEAD[via]} did nothing. This sheet only closes with a drag.`);
        return;
      }
      closeSheet(via);
      return;
    }
    if (via === "escape") {
      return;
    }
    setSearching(false);
    const prev = stack[stack.length - 2];
    if (!prev) {
      setLog("Nothing is behind this page. Back would leave the app.");
      return;
    }
    setStack(stack.slice(0, -1));
    setLog(`Back returned to ${PLACE[prev.chip]}.${top.edited ? " Filter and search changes added no steps." : ""}`);
  }

  function goTab(page: PageId) {
    setSearching(false);
    if (page === top.page) {
      setLog(`Already on ${TITLE[page]}.`);
      return;
    }
    const chip = kept[page];
    push({ page, chip, q: "", edited: false });
    setLog(CREATE[chip] === label ? `${TITLE[page]}.` : `${PLACE[chip]}. The button now says ${CREATE[chip]}.`);
  }

  function pickChip(chip: ChipId) {
    if (chip === top.chip) {
      return;
    }
    setKept((k) => ({ ...k, [top.page]: chip }));
    const said = CREATE[chip] === label ? "The link changed in place." : `The button now says ${CREATE[chip]}.`;
    if (top.page === "explore") {
      push({ ...top, chip, edited: false });
    } else {
      replaceTop({ ...top, chip, edited: true });
    }
    setLog(`${CHIP_LABEL[chip]}. ${said}`);
  }

  function openCard(index: number) {
    if (top.page === "projects") {
      setLog(top.chip === "brands" ? "Brands open in their own panel. That part isn't in this demo." : "Projects open in the editor. That part isn't in this demo.");
      return;
    }
    const name = GRID[top.chip].items[index]?.[0] ?? "";
    openSheet(
      { kind: "detail", chip: top.chip, index, moves: 0, addr: null },
      mode === "poc" ? `Opened ${name}. This sheet only closes with Back.` : `Opened ${name}. Drag it down, tap X or press Back.`,
    );
  }

  function step(delta: number) {
    if (!sheet || sheet.kind !== "detail") {
      return;
    }
    const items = GRID[sheet.chip].items;
    const index = (sheet.index + delta + items.length) % items.length;
    const entry = items[index];
    if (!entry) {
      return;
    }
    setSheet({ ...sheet, index, moves: sheet.moves + 1, addr: `/${entry[1].toLowerCase()}/${slug(entry[0])}` });
    setLog(`${entry[0]}. The link changed in place.`);
  }

  function openCreate() {
    openSheet({ kind: "create", chip: top.chip }, `${label} on ${PLACE[top.chip]}.${mode === "poc" ? " This sheet only closes with a drag." : ""}`);
  }

  function openMore() {
    openSheet({ kind: "more" }, mode === "poc" ? "Opened More. This sheet only closes with a drag." : "Opened More.");
  }

  function changeMode(m: Mode) {
    if (m === mode) {
      return;
    }
    setMode(m);
    setStack([HOME]);
    setKept(START);
    setSearching(false);
    setLeaving(null);
    seq.current += 1;
    setSheet({ ...FIRST, id: seq.current });
    setLog(OPENING[m]);
  }

  function tapOutside() {
    if (!sheet) {
      return;
    }
    if (mode === "poc") {
      setLog(`Tapping outside did nothing. ${onlyWay(sheet)}`);
      return;
    }
    closeSheet("outside");
  }

  function openSearch() {
    setSearching(true);
    setLog(`Searching ${TITLE[top.page]}. What you type goes in the link.`);
  }

  function closeSearch() {
    refocusSearch.current = true;
    setSearching(false);
    if (top.q) {
      replaceTop({ ...top, q: "" });
    }
    setLog("Search closed.");
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape" && sheet) {
      e.preventDefault();
      back("escape");
    }
  }

  function backTag(): string {
    if (sheet && mode === "poc") {
      return pocWay(sheet) === "drag" ? "Ignored by this sheet" : "Closes this sheet";
    }
    if (sheet) {
      return "2 · Closes the sheet";
    }
    return "2 · Filters add no steps";
  }

  const sheetTag = (s: Sheet) => (mode === "rules" ? "1 · Same close on every sheet" : pocWay(s) === "drag" ? "Drag only here" : "Back only here");
  const address = sheet?.kind === "detail" && sheet.addr ? sheet.addr : linkFor(top);
  const grid = GRID[top.chip];
  const q = top.q.trim().toLowerCase();
  const cards = grid.items.map(([name, kind], i) => ({ name, kind, i })).filter((c) => !q || c.name.toLowerCase().includes(q));

  const tab = (page: PageId) => (
    <button type="button" className="rp-tab" aria-current={top.page === page ? "page" : undefined} onClick={() => goTab(page)}>
      <Icon name={page} size={18} />
      <span>{TITLE[page]}</span>
    </button>
  );

  return (
    <Panel className="rp rp-on" hint="Esc works as Back">
      <div className="rp-wrap" ref={rootRef} onKeyDown={onKeyDown}>
        <div className="rp-side">
          <Seg
            label="Version"
            value={mode}
            onChange={changeMode}
            options={[
              { value: "poc", label: "Before" },
              { value: "rules", label: "After" },
            ]}
          />
          {mode === "rules" ? (
            <ol className="rp-rules">
              <li>Every sheet closes the same way: a drag, the X or Back.</li>
              <li>Back closes an open sheet first. Filters and search add no steps.</li>
              <li>The Create button is named for the page it is on.</li>
            </ol>
          ) : (
            <p className="rp-before">The proof of concept the work started from. One sheet closes only with Back, the next only with a drag.</p>
          )}
        </div>

        <div className="rp-phone" role="group" aria-label="Phone app">
          <div className="rp-screen">
            <div className="rp-addr">
              <span>
                <span className="rp-addr-k">Link</span>
                {address}
              </span>
            </div>
            <div className="rp-app" inert={sheet !== null}>
              <div className="rp-head">
                <div className="rp-top">
                  {searching ? (
                    <>
                      <input
                        className="rp-search"
                        type="search"
                        aria-label={`Search ${TITLE[top.page]}`}
                        placeholder={`Search ${TITLE[top.page]}`}
                        value={top.q}
                        autoFocus
                        onChange={(e) => replaceTop({ ...top, q: e.target.value, edited: true })}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            e.stopPropagation();
                            closeSearch();
                          }
                        }}
                      />
                      <button type="button" className="rp-icon" aria-label="Close search" onClick={closeSearch}>
                        <Icon name="close" size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="rp-title">{TITLE[top.page]}</p>
                      <button ref={searchBtn} type="button" className="rp-icon" aria-label={`Search ${TITLE[top.page]}`} onClick={openSearch}>
                        <Icon name="search" size={14} />
                      </button>
                    </>
                  )}
                </div>
                <div className="rp-chips" role="group" aria-label={top.page === "explore" ? "Gallery tabs" : "Filters"}>
                  {CHIPS[top.page].map((c) => (
                    <button key={c} type="button" className="rp-chip" aria-pressed={c === top.chip} onClick={() => pickChip(c)}>
                      {CHIP_LABEL[c]}
                    </button>
                  ))}
                </div>
                {!sheet && <span className="rp-tag rp-tag-abs rp-tag-top">{top.page === "explore" ? "2 · Tabs sync to the link" : "2 · Filters sync to the link"}</span>}
              </div>

              <div className="rp-grid">
                {cards.map((c) => (
                  <button key={`${top.chip}-${c.name}`} type="button" className="rp-card" onClick={() => openCard(c.i)}>
                    <Thumb shape={grid.shape} tone={c.i} />
                    <span className="rp-card-n">{c.name}</span>
                    <span className="rp-card-k">{c.kind}</span>
                  </button>
                ))}
                {cards.length === 0 && <p className="rp-empty">No matches</p>}
              </div>

              <nav className="rp-bar" aria-label="Tabs">
                {tab("explore")}
                {tab("projects")}
                <button type="button" className="rp-fab" onClick={openCreate}>
                  <span className="rp-fab-c" aria-hidden="true">
                    <Icon name="plus" size={18} />
                  </span>
                  <span key={flash} className={flash ? "rp-fab-l rp-flash" : "rp-fab-l"}>
                    {label}
                  </span>
                </button>
                {tab("assets")}
                <button type="button" className="rp-tab" onClick={openMore}>
                  <Icon name="more" size={18} />
                  <span>More</span>
                </button>
                {!sheet && <span className="rp-tag rp-tag-abs rp-tag-fab">3 · Label follows the page</span>}
              </nav>
            </div>

            {leaving && (
              <div className="rp-layer rp-out" aria-hidden="true" inert>
                <div className="rp-scrim" />
                <SheetPanel sheet={leaving.sheet} mode={mode} tag={null} leaving={{ from: leaving.from, onDone: () => setLeaving(null) }} />
              </div>
            )}
            {sheet && (
              <div className="rp-layer">
                <div className="rp-scrim" onClick={tapOutside} />
                <SheetPanel
                  key={sheet.id}
                  sheet={sheet}
                  mode={mode}
                  tag={sheetTag(sheet)}
                  panelRef={panelRef}
                  onClose={closeSheet}
                  onStep={step}
                  onSay={setLog}
                />
              </div>
            )}
          </div>
          <div className="rp-sys">
            <button type="button" className="rp-back" onClick={() => back("back")}>
              <Icon name="back" size={14} />
              Back
            </button>
            <span className="rp-tag">{backTag()}</span>
          </div>
        </div>

        <p className="rp-log" aria-live="polite" aria-atomic="true">
          {log}
        </p>
      </div>
    </Panel>
  );
}
