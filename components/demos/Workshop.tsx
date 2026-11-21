"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { Panel, useReducedMotion } from "./kit";
import "./workshop.css";

/**
 * Three working pieces of the workflow, each beside the paragraph it belongs
 * to. BoardRules: real board-layout rules, lightly paraphrased, drawing a
 * schematic board; switch one off to see the board without it. NoteCleanup: an
 * invented first pass of notes on one screen pair, pruned to four, by slider
 * or one step at a time. MorningBoard: the morning board with sample data.
 * Nothing here is sent anywhere.
 */

export function BoardRules() {
  return (
    <Panel className="ws" hint="Real rules, lightly paraphrased">
      <RulePane />
    </Panel>
  );
}

export function NoteCleanup() {
  return (
    <Panel className="ws" hint="An example, not a real file">
      <CleanupPane />
    </Panel>
  );
}

export function MorningBoard() {
  return (
    <Panel className="ws" hint="Sample data">
      <MorningPane />
    </Panel>
  );
}


type RuleId = "pair" | "gap" | "title" | "box" | "ann" | "notes";
type Rule = { id: RuleId; text: string; without: string };
type Rules = Record<RuleId, boolean>;

const RULES: Rule[] = [
  { id: "pair", text: "Phone on the left, desktop on the right, 80\u00a0px apart.", without: "Phone and desktop land in any order, at any spacing." },
  { id: "gap", text: "Between pairs: 80\u00a0px, a connector arrow, 80\u00a0px.", without: "The pairs bunch up, with no arrow to say which comes first." },
  { id: "title", text: "A title above each pair.", without: "No titles, so nobody can tell what each pair shows." },
  { id: "box", text: "A dashed box around the flow, labeled Start here.", without: "No box, so nobody knows where the flow starts." },
  { id: "ann", text: "Notes go on the screens as annotations. No side panels, no numbered markers.", without: "Numbered markers point to a list in a side panel." },
  { id: "notes", text: "A Notes frame beside the flow, in sections.", without: "Notes scatter across the board, with no sections." },
];
const ALL_ON: Rules = { pair: true, gap: true, title: true, box: true, ann: true, notes: true };
const ALL_OFF: Rules = { pair: false, gap: false, title: false, box: false, ann: false, notes: false };

const W = 84;
const H = 78;
type Rect = { x: number; y: number; w: number; h: number };
type Kind = "phone" | "desk";
type ScreenId = "p1-phone" | "p1-desk" | "p2-phone" | "p2-desk";
type Screen = { id: ScreenId; kind: Kind; pair: 1 | 2 };
type Mark = { n: number; x: number; y: number; w: number; ty: number };

const SCREENS: Screen[] = [
  { id: "p1-phone", kind: "phone", pair: 1 },
  { id: "p1-desk", kind: "desk", pair: 1 },
  { id: "p2-phone", kind: "phone", pair: 2 },
  { id: "p2-desk", kind: "desk", pair: 2 },
];
const SIZE: Record<Kind, { w: number; h: number }> = { phone: { w: 8, h: 17 }, desk: { w: 27, h: 17 } };
const MARKS: Partial<Record<ScreenId, Mark>> = {
  "p1-desk": { n: 1, x: 66, y: 13, w: 28, ty: 60 },
  "p2-phone": { n: 2, x: 12, y: 64, w: 76, ty: 86 },
  "p2-desk": { n: 3, x: 30, y: 13, w: 34, ty: 46 },
};
const TITLES: Record<1 | 2, string> = { 1: "Draft prompt", 2: "Enhanced, with Undo" };
const NOTE_SECTIONS = ["Flow", "Rules", "Engineering", "Decisions"];
const SIDE_PANEL: Rect = { x: 58, y: 53, w: 22, h: 20 };
const NOTES_FRAME: Rect = { x: 58, y: 8, w: 22, h: 41 };
const LOOSE: Rect[] = [
  { x: 35, y: 1.5, w: 15, h: 5 },
  { x: 60, y: 13, w: 17, h: 7 },
  { x: 63, y: 31, w: 14, h: 6 },
];
const ARROW: Rect = { x: 28, y: 37.5, w: 0, h: 6 };

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const place = (r: Rect): CSSProperties => ({ left: pct(r.x, W), top: pct(r.y, H), width: pct(r.w, W), height: pct(r.h, H) });
const at = (x: number, y: number): CSSProperties => ({ left: pct(x, W), top: pct(y, H) });

function layout(r: Rules): Record<ScreenId, Rect> {
  const p1 = r.pair ? { phone: { x: 8, y: 15.5 }, desk: { x: 21, y: 15.5 } } : { phone: { x: 37.5, y: 18 }, desk: { x: 8, y: 15.5 } };
  const p2 = r.pair ? { phone: { x: 8, y: 52.5 }, desk: { x: 21, y: 52.5 } } : { phone: { x: 8, y: 54 }, desk: { x: 24, y: 51.5 } };
  const off = r.gap ? { x: 0, y: 0 } : { x: 1.5, y: -12 };
  return {
    "p1-phone": { ...p1.phone, ...SIZE.phone },
    "p1-desk": { ...p1.desk, ...SIZE.desk },
    "p2-phone": { x: p2.phone.x + off.x, y: p2.phone.y + off.y, ...SIZE.phone },
    "p2-desk": { x: p2.desk.x + off.x, y: p2.desk.y + off.y, ...SIZE.desk },
  };
}

function ScreenBody({ s, rules }: { s: Screen; rules: Rules }) {
  const m = MARKS[s.id];
  return (
    <>
      <i className="ws-s-top" />
      {s.kind === "desk" && <i className="ws-s-side" />}
      <i className="ws-s-fld" />
      <i className="ws-s-go" />
      {s.pair === 2 && <i className="ws-s-toast" />}
      {m && (
        <>
          <span className={rules.ann ? "ws-ann" : "ws-ann is-off"} style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, height: `${m.ty - m.y}%` }}>
            <b />
            <i />
          </span>
          <span className={rules.ann ? "ws-mk is-off" : "ws-mk"} style={{ left: `${m.x}%`, top: `${m.ty}%` }}>
            {m.n}
          </span>
        </>
      )}
    </>
  );
}

function RulePane() {
  const [rules, setRules] = useState<Rules>(ALL_ON);
  const [last, setLast] = useState<RuleId | null>(null);
  const [hl, setHl] = useState<RuleId | null>(null);

  const sc = layout(rules);
  const rects = Object.values(sc);
  const left = Math.min(...rects.map((r) => r.x)) - 4;
  const right = Math.max(...rects.map((r) => r.x + r.w)) + 4;
  const bottom = Math.max(...rects.map((r) => r.y + r.h)) + 4;
  const flow: Rect = { x: left, y: 8, w: right - left, h: bottom - 8 };
  const titleAt = (a: Rect, b: Rect) => at(Math.min(a.x, b.x), Math.min(a.y, b.y) - 3.6);

  const off = RULES.filter((r) => !rules[r.id]);
  const lastOff = off.find((r) => r.id === last) ?? off[0];

  const toggle = (id: RuleId) => {
    setRules((r) => ({ ...r, [id]: !r[id] }));
    setLast(id);
  };
  const cls = (base: string, shown: boolean, rule: RuleId) => `${base}${shown ? "" : " is-off"}${hl === rule ? " is-hl" : ""}`;

  return (
    <div className="ws-grid">
      <div className="ws-file">
        <div className="ws-file-hd">
          <span>Board rules</span>
          <span>
            {RULES.length - off.length} of {RULES.length} on
          </span>
        </div>
        <p className="ws-md" aria-hidden="true">
          ## Layout
        </p>
        <ul className="ws-rules" aria-label="Board rules. Switch one off to see the board without it.">
          {RULES.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                role="switch"
                className="ws-rl"
                aria-checked={rules[r.id]}
                onClick={() => toggle(r.id)}
                onMouseEnter={() => setHl(r.id)}
                onMouseLeave={() => setHl(null)}
                onFocus={() => setHl(r.id)}
                onBlur={() => setHl(null)}
              >
                <span className="ws-sw" aria-hidden="true" />
                <span className="ws-rt">{r.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="ws-view">
        <div className="ws-cv" role="img" aria-label={`A schematic Figma board built with ${RULES.length - off.length} of ${RULES.length} rules on.`}>
          <span className={cls("ws-flow", rules.box, "box")} style={place(flow)} />
          <span className={cls("ws-start", rules.box, "box")} style={at(flow.x, 3.1)}>
            Start here
          </span>
          <span className={cls("ws-arrow", rules.gap, "gap")} style={place(ARROW)} />
          <span className={cls("ws-ttl", rules.title, "title")} style={titleAt(sc["p1-phone"], sc["p1-desk"])}>
            {TITLES[1]}
          </span>
          <span className={cls("ws-ttl", rules.title, "title")} style={titleAt(sc["p2-phone"], sc["p2-desk"])}>
            {TITLES[2]}
          </span>
          {SCREENS.map((s) => {
            const lit = hl === "pair" || (hl === "gap" && s.pair === 2) || (hl === "ann" && MARKS[s.id] !== undefined);
            return (
              <span key={s.id} className={`ws-scr ws-${s.kind} ws-p${s.pair}${lit ? " is-hl" : ""}`} style={place(sc[s.id])}>
                <ScreenBody s={s} rules={rules} />
              </span>
            );
          })}
          <span className={cls("ws-nf", rules.notes, "notes")} style={place(NOTES_FRAME)}>
            <span className="ws-nf-h">Notes</span>
            {NOTE_SECTIONS.map((n) => (
              <span key={n} className="ws-nf-s">
                <span>{n}</span>
                <i />
                <i />
              </span>
            ))}
          </span>
          {LOOSE.map((r, i) => (
            <span key={i} className={cls("ws-loose", !rules.notes, "notes")} style={place(r)}>
              <i />
              <i />
            </span>
          ))}
          <span className={cls("ws-side", !rules.ann, "ann")} style={place(SIDE_PANEL)}>
            <span className="ws-nf-h">Annotations</span>
            {[1, 2, 3].map((n) => (
              <span key={n} className="ws-side-r">
                <b>{n}</b>
                <i />
              </span>
            ))}
          </span>
        </div>
        <div className="ws-read">
          <p aria-live="polite">
            {lastOff ? (
              <>
                {RULES.length - off.length} of {RULES.length} rules on. {off.length === RULES.length ? "No rules, so every board comes out different." : lastOff.without}
              </>
            ) : (
              <>
                All six rules on, so the board comes out the same every time. <strong>Switch one off.</strong>
              </>
            )}
          </p>
          <div className="ws-all">
            <button type="button" className="demo-btn" disabled={off.length === 0} onClick={() => setRules(ALL_ON)}>
              All on
            </button>
            <button
              type="button"
              className="demo-btn"
              disabled={off.length === RULES.length}
              onClick={() => {
                setRules(ALL_OFF);
                setLast(null);
              }}
            >
              All off
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


type Note = { id: string; text: string; cut?: number; why?: string };

const NOTES: Note[] = [
  { id: "restate", text: "This screen shows the prompt bar with the new Enhance prompt button.", cut: 4, why: "Cut a note that restates the screen." },
  { id: "field", text: "Prompt field.", cut: 1, why: "Cut a label on something obvious." },
  { id: "flow", text: "Enhance prompt rewrites the prompt in place, and a toast appears with an Undo option so the user can go back to the original." },
  { id: "gen", text: "Generate button.", cut: 2, why: "Cut another obvious label." },
  {
    id: "long",
    text: "When the user selects Enhance prompt, the system sends their current prompt to the model, which reviews it for clarity, detail, tone and structure and returns an improved version, which then replaces the original text in the prompt field.",
    cut: 8,
    why: "Cut a long explanation. The flow note already says it.",
  },
  { id: "rule", text: "The Enhance prompt button is disabled when the prompt field is empty." },
  { id: "lib", text: "Uses the Button component from the component library, the same component library the rest of the app uses.", cut: 7, why: "Cut a note that names the library twice." },
  { id: "dup", text: "Enhance prompt is disabled if the prompt is empty.", cut: 6, why: "Cut a duplicate." },
  { id: "after", text: "After enhancing, the prompt field shows the enhanced prompt.", cut: 5, why: "Cut a note that says the same thing twice." },
  { id: "eng", text: "Undo uses the new Toast component. Keep the original prompt until the toast closes." },
  { id: "undo", text: "Undo link: undoes the enhancement.", cut: 3, why: "Cut a third obvious label." },
  { id: "dec", text: "We went with a button instead of enhancing the prompt automatically before it's sent." },
];
const CUTS = NOTES.filter((n) => n.cut !== undefined).length;
const PRUNED: { head: string; text: string }[] = [
  { head: "Flow", text: "Enhance prompt rewrites the text in place. A toast offers Undo, which brings back the original." },
  { head: "Rules", text: "Disabled while the prompt is empty." },
  { head: "Engineering", text: "Undo lives in the new Toast. Hold the original prompt until the toast closes." },
  { head: "Decisions", text: "A button, not an automatic rewrite, so people read the new prompt and can undo it." },
];

function CleanupPane() {
  const id = "ws-prune";
  const [step, setStep] = useState(0);
  const max = CUTS + 1;
  const pruned = step === max;
  const count = NOTES.length - Math.min(step, CUTS);
  const current = NOTES.find((n) => n.cut === step);
  const say = pruned ? "Edited and sorted under four headings. This is the version a coworker sees." : (current?.why ?? "First pass, as the agent left it. Press Next to prune.");

  return (
    <div className="ws-clean">
      <div className="ws-ctl">
        <label htmlFor={id}>Prune</label>
        <input id={id} type="range" min={0} max={max} step={1} value={step} aria-valuetext={`${count} notes. ${say}`} onChange={(e) => setStep(Number(e.target.value))} />
        <div className="ws-ends" aria-hidden="true">
          <span>First pass</span>
          <span>Pruned</span>
        </div>
      </div>
      <div className="ws-nav">
        <button type="button" className="demo-btn" disabled={step === 0} onClick={() => setStep((n) => Math.max(0, n - 1))}>
          <span aria-hidden="true">←</span> Prev
        </button>
        <span className="ws-nav-n">
          Step {step + 1} of {max + 1}
        </span>
        <button type="button" className={pruned ? "demo-btn" : "demo-btn pri"} disabled={pruned} onClick={() => setStep((n) => Math.min(max, n + 1))}>
          Next <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className="ws-out" aria-live="polite">
        <div className="ws-big">
          {count}
          <small>notes</small>
        </div>
        <p>{say}</p>
      </div>
      <div className="ws-sheet">
        <div className="ws-sheet-hd">
          <span className="ws-thumb" aria-hidden="true">
            <i />
            <i />
          </span>
          <span>
            <b>Enhance prompt, after</b>
            <small>Notes on one screen pair</small>
          </span>
        </div>
        {pruned ? (
          <dl className="ws-pruned">
            {PRUNED.map((p) => (
              <div key={p.head}>
                <dt>{p.head}</dt>
                <dd>{p.text}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <ul className="ws-chips">
            {NOTES.map((n) => {
              const gone = n.cut !== undefined && n.cut <= step;
              return (
                <li key={n.id} className={`ws-chip${gone ? " is-cut" : ""}${n.cut === step ? " is-now" : ""}`}>
                  {gone ? <del>{n.text}</del> : n.text}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}


type Source = "Jira" | "Slack" | "Figma" | "GitHub";
type Item = { id: string; src: Source; title: string; action: string; due?: string; fresh?: boolean };

const NEEDS: Item[] = [
  { id: "n1", src: "Figma", title: "Design lead asked why the share sheet spacing changed", action: "Reply with the spacing rule and link the frame." },
  { id: "n2", src: "Slack", title: "PM needs a pick on the trial banner copy by noon", action: "Choose option B and post it in the thread." },
  { id: "n3", src: "Jira", title: "Engineer found a missing error state on upload", action: "Add the error frame, then comment on the ticket." },
];
const ACTIVE: Item[] = [
  { id: "a1", src: "Jira", title: "Template picker, phone pass", action: "Finish the phone frames and hand off.", due: "Today" },
  { id: "a2", src: "GitHub", title: "My fix for caption text overflow", action: "Answer the review comment.", due: "Thu" },
];
const FYI: Item[] = [
  { id: "f1", src: "Slack", title: "Engineering moved the release to Wednesday", action: "No action. Handoff dates still hold." },
  { id: "f2", src: "Figma", title: "Design lead added new icons to the library", action: "Use them on the next pass." },
];
const RESOLVED: Item[] = [
  { id: "r1", src: "Jira", title: "Engineer closed the toast spacing bug", action: "Nothing left to do." },
  { id: "r2", src: "Slack", title: "PM approved the pricing page copy", action: "Nothing left to do." },
];

/** What the first scan turns up: two new items, and one active item that got resolved. */
const SCAN_SOURCES = ["Jira", "Slack", "Figma comments", "GitHub"];
const SCAN_STEP = 520;
const FOUND_NEED: Item = { id: "n4", src: "Slack", title: "Engineer asked which Toast variant the upload error uses", action: "Point to the Toast page and reply in the thread.", fresh: true };
const FOUND_FYI: Item = { id: "f3", src: "Jira", title: "Template picker moved into this sprint", action: "No action. The phone pass is already on the board.", fresh: true };
const MERGED_ID = "a2";
const MERGED: Item = { id: "r0", src: "GitHub", title: "My fix for caption text overflow was approved and merged", action: "Nothing left to do.", fresh: true };

function BoardItem({ it, scans, onSaved }: { it: Item; scans: number; onSaved: (title: string) => void }) {
  const fid = `ws-note-${it.id}`;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState("");
  const [savedAt, setSavedAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      input.current?.focus();
    }
  }, [open]);

  const close = () => {
    setOpen(false);
    btn.current?.focus();
  };
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) {
      return;
    }
    setSaved(text);
    setSavedAt(scans);
    onSaved(it.title);
    close();
  };

  return (
    <li className="ws-it">
      <div className="ws-it-main">
        <p className="ws-it-t">
          <span className="ws-src">{it.src}</span>
          {it.title}
          {it.fresh && <span className="ws-new">New</span>}
          {it.due && <span className="ws-due">Due {it.due}</span>}
        </p>
        <p className="ws-it-a">
          <span className="ws-sr">Suggested: </span>
          <span className="ws-arr" aria-hidden="true">
            →
          </span>
          {it.action}
        </p>
      </div>
      <button
        ref={btn}
        type="button"
        className="ws-nb"
        aria-expanded={open}
        aria-controls={open ? fid : undefined}
        onClick={() => {
          if (open) {
            close();
            return;
          }
          setDraft(saved);
          setOpen(true);
        }}
      >
        {saved ? "Edit note" : "Note to Claude"}
      </button>
      {saved && !open && (
        <p className="ws-mine">
          <span>{savedAt < scans ? "Picked up by the scan" : "Saved for the next scan"}</span>
          {saved}
        </p>
      )}
      {open && (
        <form id={fid} className="ws-nform" onSubmit={save}>
          <input
            ref={input}
            type="text"
            aria-label={`Note to Claude about: ${it.title}`}
            placeholder="e.g. Draft the reply, I'll send it"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                close();
              }
            }}
          />
          <button type="submit" className="demo-btn pri" disabled={!draft.trim()}>
            Save
          </button>
          <button type="button" className="demo-btn" onClick={close}>
            Cancel
          </button>
        </form>
      )}
    </li>
  );
}

function Group({ title, items, scans, onSaved }: { title: string; items: Item[]; scans: number; onSaved: (title: string) => void }) {
  const hid = `ws-grp-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <div className="ws-grp">
      <p className="ws-grp-h" id={hid}>
        <span>{title}</span>
        <span className="ws-n">{items.length}</span>
      </p>
      <ul className="ws-items" aria-labelledby={hid}>
        {items.map((it) => (
          <BoardItem key={it.id} it={it} scans={scans} onSaved={onSaved} />
        ))}
      </ul>
    </div>
  );
}

function MorningPane() {
  const rid = "ws-resolved";
  const reduce = useReducedMotion();
  const [showResolved, setShowResolved] = useState(false);
  const [said, setSaid] = useState("");
  /** Which source the scan is reading, or null when it is idle. */
  const [at, setAt] = useState<number | null>(null);
  const [scans, setScans] = useState(0);
  const onSaved = (title: string) => setSaid(`Note saved for the next scan: ${title}. Nothing was sent.`);

  const finish = () => {
    setAt(null);
    setScans((n) => n + 1);
    setSaid(scans === 0 ? "Scan done. Two new items, one resolved." : "Scan done. Nothing new since the last one.");
  };

  useEffect(() => {
    if (at === null) {
      return;
    }
    const t = window.setTimeout(() => {
      if (at + 1 < SCAN_SOURCES.length) {
        setAt(at + 1);
      } else {
        finish();
      }
    }, SCAN_STEP);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);

  const scan = () => {
    if (at !== null) {
      return;
    }
    if (reduce) {
      finish();
      return;
    }
    setSaid("Scanning.");
    setAt(0);
  };

  const found = scans > 0;
  const fresh = scans === 1;
  const mark = (it: Item): Item => ({ ...it, fresh: fresh && it.fresh });
  const needs = found ? [mark(FOUND_NEED), ...NEEDS] : NEEDS;
  const active = found ? ACTIVE.filter((it) => it.id !== MERGED_ID) : ACTIVE;
  const fyi = found ? [...FYI, mark(FOUND_FYI)] : FYI;
  const resolved = found ? [mark(MERGED), ...RESOLVED] : RESOLVED;

  let line = "Last scan this morning";
  if (at !== null) {
    line = `Scanning ${SCAN_SOURCES[at]}`;
  } else if (scans === 1) {
    line = "Scanned just now: 2 new, 1 resolved";
  } else if (scans > 1) {
    line = "Scanned just now: nothing new";
  }

  return (
    <div className="ws-morn">
      <div className="ws-scanbar">
        <div className="ws-scan">
          <p>{line}</p>
          <ul className="ws-srcs" aria-hidden="true">
            {SCAN_SOURCES.map((src, i) => (
              <li key={src} className={at === null ? undefined : i < at ? "is-done" : i === at ? "is-now" : "is-wait"}>
                {src}
              </li>
            ))}
          </ul>
        </div>
        <button type="button" className={scans === 0 ? "demo-btn pri" : "demo-btn"} disabled={at !== null} onClick={scan}>
          {at !== null ? "Scanning" : scans === 0 ? "Run daily scan" : "Scan again"}
        </button>
      </div>
      <Group title="Needs my response" items={needs} scans={scans} onSaved={onSaved} />
      <Group title="Active, by due date" items={active} scans={scans} onSaved={onSaved} />
      <Group title="FYI" items={fyi} scans={scans} onSaved={onSaved} />
      <div className="ws-grp">
        <button type="button" className="ws-grp-h ws-grp-btn" aria-expanded={showResolved} aria-controls={rid} onClick={() => setShowResolved((v) => !v)}>
          <span>Resolved</span>
          <span className="ws-n">{resolved.length}</span>
          <span className="ws-chev" aria-hidden="true">
            ›
          </span>
        </button>
        <ul id={rid} className="ws-items" aria-label="Resolved" hidden={!showResolved}>
          {resolved.map((it) => (
            <BoardItem key={it.id} it={it} scans={scans} onSaved={onSaved} />
          ))}
        </ul>
      </div>
      <p className="ws-sr" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
