"use client";

import { Fragment, useEffect, useState } from "react";
import { Panel, Seg, useReducedMotion } from "./kit";
import "./parity-check.css";

/**
 * The QF.DSX parity audit as a small table. October: real findings from the
 * audit, each opening the parity panel its page in the file carries. November:
 * the same scan over the same rows, with every one all good. The November
 * cell text lives in AFTER below, so it can be corrected in one place.
 */

type Beat = "oct" | "nov";
type Flag = "drift" | "broken" | "missing";
type Status = Flag | "ok";
type Owner = "Eng" | "Design" | "Both";
type Fix = { owner: Owner; text: string };
type Finding = {
  id: string;
  name: string;
  spec: string;
  shipped: string;
  records: string;
  status: Status;
  owner: Owner;
  source: string;
  drifted: string;
  fixes: Fix[];
  since?: string;
  /** November only: what changed since the audit. */
  changed?: string;
};

const FINDINGS: Finding[] = [
  {
    id: "button",
    name: "Button, size 30",
    spec: "40 px tall",
    shipped: "36 px tall",
    records: "36 px, with a warning",
    status: "drift",
    owner: "Both",
    source: "Button component and its size tokens",
    drifted: "The size 30 token says 40 px. The shipped button is 36 px. QF.DSX keeps 36 px and carries a warning.",
    fixes: [{ owner: "Both", text: "Agree on one height for size 30, then make the token and the button match." }],
  },
  {
    id: "tooltip",
    name: "Tooltip",
    spec: "background.overlay.neutral",
    shipped: "No background",
    records: "Flagged",
    status: "broken",
    owner: "Eng",
    source: "Tooltip component and background.overlay.neutral",
    drifted: "The background token had been dropped, so the shipped tooltip rendered with no background.",
    fixes: [{ owner: "Eng", text: "Put the background token back on the tooltip." }],
    since: "Engineering fixed it.",
  },
  {
    id: "toast",
    name: "Toast",
    spec: "Not in the system or Storybook",
    shipped: "Hand-rolled toasts",
    records: "A new Toast component",
    status: "missing",
    owner: "Both",
    source: "App screens. Nothing in the design system or Storybook.",
    drifted: "The design system had no toast at all. The app built its own toasts by hand.",
    fixes: [
      { owner: "Design", text: "Design one Toast for the system. Done in QF.DSX." },
      { owner: "Eng", text: "Build it and replace the hand-rolled toasts." },
    ],
  },
  {
    id: "text",
    name: "Text styles",
    spec: "A font family per style",
    shipped: "A font family per style",
    records: "Matches",
    status: "ok",
    owner: "Eng",
    source: "Typeset tokens",
    drifted: "Nothing. The typesets match what ships.",
    fixes: [],
  },
  {
    id: "tabs",
    name: "Tabs",
    spec: "Shared UI Tabs",
    shipped: "Ships unstyled",
    records: "Flagged",
    status: "broken",
    owner: "Both",
    source: "Shared UI Tabs component and Storybook",
    drifted: "The shared Tabs component shipped with no styles.",
    fixes: [{ owner: "Both", text: "Settle one Tabs style, then ship it in the shared component." }],
  },
  {
    id: "color",
    name: "Color usage",
    spec: "Semantic color tokens",
    shipped: "Primitive tokens, used directly",
    records: "Flagged, cleanup ticket",
    status: "drift",
    owner: "Eng",
    source: "Component source and color tokens",
    drifted: "Components used primitive color tokens directly instead of semantic ones.",
    fixes: [{ owner: "Eng", text: "Swap primitive tokens for semantic ones. A cleanup ticket was opened." }],
  },
];

/** The same rows a month later. Each one reads as its October fix, applied. */
const AFTER: Record<string, { spec: string; shipped: string; records: string; changed: string }> = {
  button: { spec: "36 px tall", shipped: "36 px tall", records: "36 px", changed: "The size 30 token and the shipped button agree on 36 px." },
  tooltip: { spec: "background.overlay.neutral", shipped: "Background restored", records: "Matches", changed: "Engineering put the background token back on the tooltip." },
  toast: { spec: "Toast, in the system", shipped: "One Toast component", records: "The same Toast", changed: "A Toast designed in QF.DSX shipped with Enhance prompt on November 3." },
  text: { spec: "A font family per style", shipped: "A font family per style", records: "Matches", changed: "Nothing. It matched in October and still does." },
  tabs: { spec: "Shared UI Tabs", shipped: "Ships styled", records: "Matches", changed: "The shared Tabs component ships with one style." },
  color: { spec: "Semantic color tokens", shipped: "Semantic tokens", records: "Matches", changed: "Components read semantic color tokens." },
};
const FINDINGS_NOV: Finding[] = FINDINGS.map((f) => ({ ...f, ...AFTER[f.id], status: "ok", fixes: [], since: undefined }));
const ROWS: Record<Beat, Finding[]> = { oct: FINDINGS, nov: FINDINGS_NOV };

const STATUS: Record<Status, string> = { drift: "Drift", broken: "Broken", missing: "Missing", ok: "All good" };
const COUNTS = FINDINGS.reduce<Record<Status, number>>((a, f) => ({ ...a, [f.status]: a[f.status] + 1 }), { drift: 0, broken: 0, missing: 0, ok: 0 });
const STEP = 420;
const TOKEN = /([a-z]+(?:\.[a-z]+)+)/g;

/** Sets dotted token names in mono, with break points after each dot so they wrap in a narrow cell. */
function tok(s: string): React.ReactNode[] {
  return s.split(TOKEN).map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="pc-code">
        {part.split(".").map((seg, j) => (j === 0 ? seg : <Fragment key={j}>.<wbr />{seg}</Fragment>))}
      </code>
    ) : (
      part
    ),
  );
}

function Chip({ kind, children }: { kind: Status; children: React.ReactNode }) {
  return <span className={`pc-chip pc-s-${kind}`}>{children}</span>;
}

function ParityPanel({ f }: { f: Finding }) {
  return (
    <div className="pc-panel" id={`pc-p-${f.id}`} role="region" aria-label={`Parity panel: ${f.name}`}>
      <div className="pc-panel-hd">
        <span>Parity panel</span>
        <span>{f.name}</span>
      </div>
      <dl>
        <div>
          <dt>Status</dt>
          <dd>
            <Chip kind={f.status}>{STATUS[f.status]}</Chip>
          </dd>
        </div>
        {!f.changed && (
          <div>
            <dt>Source</dt>
            <dd>{tok(f.source)}</dd>
          </div>
        )}
        {f.changed ? (
          <div>
            <dt>What changed</dt>
            <dd>{tok(f.changed)}</dd>
          </div>
        ) : (
          <>
            <div>
              <dt>What drifted</dt>
              <dd>{tok(f.drifted)}</dd>
            </div>
            {f.fixes.length > 0 && (
              <div>
                <dt>Suggested fix</dt>
                <dd>
                  {f.fixes.map((fx) => (
                    <p key={fx.owner} className="pc-fix">
                      <span className="pc-tag">[{fx.owner}]</span> {fx.text}
                    </p>
                  ))}
                </dd>
              </div>
            )}
          </>
        )}
        {f.since && (
          <div>
            <dt>Since</dt>
            <dd>{f.since}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}

export function ParityCheck() {
  const reduce = useReducedMotion();
  const [beat, setBeat] = useState<Beat>("oct");
  const [checked, setChecked] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const rows = ROWS[beat];
  const total = rows.length;
  const busy = scanning && checked < total;
  const done = checked === total;

  useEffect(() => {
    if (!busy) {
      return;
    }
    const t = window.setTimeout(() => setChecked((c) => c + 1), STEP);
    return () => window.clearTimeout(t);
  }, [busy, checked]);

  const run = () => {
    setOpen(null);
    if (reduce) {
      setChecked(total);
      setScanning(false);
      return;
    }
    setChecked(0);
    setScanning(true);
  };

  const changeBeat = (b: Beat) => {
    if (b === beat) {
      return;
    }
    setBeat(b);
    setChecked(0);
    setScanning(false);
    setOpen(null);
  };

  const action = busy ? (
    <button type="button" className="demo-btn" disabled>
      Checking {checked + 1} of {total}
    </button>
  ) : (
    <button type="button" className={done ? "demo-btn" : "demo-btn pri"} onClick={run}>
      {done ? "Run again" : "Run parity check"}
    </button>
  );

  let summary: React.ReactNode;
  if (busy) {
    summary = "Checking each page against the shipped code.";
  } else if (!done) {
    summary = beat === "oct" ? `${total} components from the October audit, not checked yet.` : `The same ${total} components a month later, not checked yet.`;
  } else if (beat === "oct") {
    summary = (
      <>
        {total} checked: <b className="pc-n-ok">{COUNTS.ok} all good</b>, <b className="pc-n-drift">{COUNTS.drift} drift</b>, <b className="pc-n-broken">{COUNTS.broken} broken</b>,{" "}
        <b className="pc-n-missing">{COUNTS.missing} missing</b>. Select a row to open its parity panel.
      </>
    );
  } else {
    summary = (
      <>
        {total} checked: <b className="pc-n-ok">{total} all good</b>. Engineering kept shipping, so a scan on November 3 found the file 20 components and 40 variables behind. A day later it matched again, and
        it&apos;s synced every week.
      </>
    );
  }

  return (
    <Panel className="pc" hint="From the QF.DSX audit">
      <div className="demo-bar">
        <Seg
          label="When"
          value={beat}
          onChange={changeBeat}
          options={[
            { value: "oct", label: "October 2026" },
            { value: "nov", label: "November 2026" },
          ]}
        />
        {action}
      </div>

      <div className="pc-table">
        <div className="pc-head" aria-hidden="true">
          <span>Component</span>
          <span>Spec or token</span>
          <span>Shipped code</span>
          <span>QF.DSX records</span>
          <span>Status</span>
        </div>
        <ul className="pc-rows">
          {rows.map((f, i) => {
            const isDone = i < checked;
            const isScan = busy && i === checked;
            const isOpen = isDone && open === f.id;
            return (
              <li key={f.id} className={isOpen ? "is-open" : undefined}>
                <button
                  type="button"
                  className={isScan ? "pc-row is-scan" : "pc-row"}
                  style={isScan ? { animationDuration: `${STEP}ms` } : undefined}
                  disabled={!isDone}
                  aria-expanded={isDone ? isOpen : undefined}
                  aria-controls={isOpen ? `pc-p-${f.id}` : undefined}
                  onClick={() => setOpen(isOpen ? null : f.id)}
                >
                  <span className="pc-name">{f.name}</span>
                  <span className="pc-c">
                    <span className="pc-k">Spec or token</span>
                    <span className="pc-v">{tok(f.spec)}</span>
                  </span>
                  <span className="pc-c">
                    <span className="pc-k">Shipped code</span>
                    <span className="pc-v">{f.shipped}</span>
                  </span>
                  <span className="pc-c">
                    <span className="pc-k">QF.DSX records</span>
                    <span className="pc-v">{f.records}</span>
                  </span>
                  <span className="pc-st">
                    <span className="pc-sr">Status:</span>
                    {isDone ? (
                      <>
                        <Chip kind={f.status}>{STATUS[f.status]}</Chip>
                        {f.status !== "ok" && <span className="pc-own">[{f.owner}]</span>}
                      </>
                    ) : isScan ? (
                      <span className="pc-wait">Checking</span>
                    ) : (
                      <span className="pc-empty">
                        <span className="pc-sr">Not checked</span>
                      </span>
                    )}
                  </span>
                </button>
                {isOpen && <ParityPanel f={f} />}
              </li>
            );
          })}
        </ul>
      </div>

      <p className="pc-sum" aria-live="polite">
        {summary}
      </p>
    </Panel>
  );
}
