"use client";

import { Fragment, useEffect, useState } from "react";
import { Panel, Seg, useReducedMotion } from "./kit";
import "./parity-check.css";

/**
 * The QF.DSX parity audit as a small table. October: real findings from the
 * audit, each opening the parity panel its page in the file carries. November:
 * the scan that found the file behind production, and the sync that closed it.
 */

type Beat = "oct" | "nov";
type Status = "drift" | "broken" | "missing";
type Owner = "Eng" | "Design" | "Both";
type Sync = "behind" | "syncing" | "synced";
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
    shipped: "No font family",
    records: "Flagged",
    status: "drift",
    owner: "Eng",
    source: "Typeset tokens",
    drifted: "The shipped typesets had no font family.",
    fixes: [{ owner: "Eng", text: "Add the font family to every typeset." }],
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

const STATUS: Record<Status, string> = { drift: "Drift", broken: "Broken", missing: "Missing" };
const COUNTS = FINDINGS.reduce<Record<Status, number>>((a, f) => ({ ...a, [f.status]: a[f.status] + 1 }), { drift: 0, broken: 0, missing: 0 });
const STEP = 420;
const SYNC_MS = 1100;
const BEHIND = { components: 20, variables: 40 };
const TOKEN = /([a-z]+(?:\.[a-z]+)+)/g;

const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);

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

function Chip({ kind, children }: { kind: Status | "behind" | "ok"; children: React.ReactNode }) {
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
        <div>
          <dt>Source</dt>
          <dd>{tok(f.source)}</dd>
        </div>
        <div>
          <dt>What drifted</dt>
          <dd>{tok(f.drifted)}</dd>
        </div>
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
  const [sync, setSync] = useState<Sync>("behind");
  const [progress, setProgress] = useState(0);

  const total = FINDINGS.length;
  const busy = scanning && checked < total;
  const done = checked === total;

  useEffect(() => {
    if (!busy) {
      return;
    }
    const t = window.setTimeout(() => setChecked((c) => c + 1), STEP);
    return () => window.clearTimeout(t);
  }, [busy, checked]);

  useEffect(() => {
    if (sync !== "syncing") {
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min((now - t0) / SYNC_MS, 1);
      setProgress(k);
      if (k < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setSync("synced");
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sync]);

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

  const startSync = () => {
    if (reduce) {
      setSync("synced");
      return;
    }
    setProgress(0);
    setSync("syncing");
  };

  const left = (n: number) => {
    if (sync === "behind") {
      return n;
    }
    if (sync === "synced") {
      return 0;
    }
    return Math.round(n * (1 - easeOut(progress)));
  };

  const octAction = busy ? (
    <button type="button" className="demo-btn" disabled>
      Checking {checked + 1} of {total}
    </button>
  ) : (
    <button type="button" className={done ? "demo-btn" : "demo-btn pri"} onClick={run}>
      {done ? "Run again" : "Run parity check"}
    </button>
  );

  const novAction =
    sync === "synced" ? (
      <button type="button" className="demo-btn" onClick={() => setSync("behind")}>
        Back to the scan
      </button>
    ) : (
      <button type="button" className="demo-btn pri" onClick={startSync} disabled={sync === "syncing"}>
        {sync === "syncing" ? "Syncing" : "Sync"}
      </button>
    );

  const octSummary = done ? (
    <>
      {total} checked: <b className="pc-n-drift">{COUNTS.drift} drift</b>, <b className="pc-n-broken">{COUNTS.broken} broken</b>,{" "}
      <b className="pc-n-missing">{COUNTS.missing} missing</b>. Select a row to open its parity panel.
    </>
  ) : busy ? (
    "Checking each page against the shipped code."
  ) : (
    `${total} components from the October audit, not checked yet.`
  );

  const novSummary = {
    behind: "Engineering kept shipping. A month after the audit, a scan found QF.DSX 20 components and 40 variables behind production.",
    syncing: "Syncing the file with production.",
    synced: "November 4: back in full parity. Synced every week since.",
  }[sync];

  return (
    <Panel className="pc" hint="From the QF.DSX audit">
      <div className="demo-bar">
        <Seg
          label="When"
          value={beat}
          onChange={setBeat}
          options={[
            { value: "oct", label: "October 2026" },
            { value: "nov", label: "November 2026" },
          ]}
        />
        {beat === "oct" ? octAction : novAction}
      </div>

      {beat === "oct" ? (
        <div className="pc-table">
          <div className="pc-head" aria-hidden="true">
            <span>Component</span>
            <span>Spec or token</span>
            <span>Shipped code</span>
            <span>QF.DSX records</span>
            <span>Status</span>
          </div>
          <ul className="pc-rows">
            {FINDINGS.map((f, i) => {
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
                          <span className="pc-own">[{f.owner}]</span>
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
      ) : (
        <div className="pc-nov">
          <div className="pc-nov-hd">
            {sync === "synced" ? <Chip kind="ok">In parity</Chip> : <Chip kind="behind">{sync === "syncing" ? "Syncing" : "Behind"}</Chip>}
            <span>{sync === "synced" ? "Sync, November 4, 2026" : "Scan, November 3, 2026"}</span>
          </div>
          <div className="pc-tiles">
            <div className={sync === "synced" ? "pc-tile" : "pc-tile is-behind"}>
              <div className="pc-big">{left(BEHIND.components)}</div>
              <p>components behind production</p>
            </div>
            <div className={sync === "synced" ? "pc-tile" : "pc-tile is-behind"}>
              <div className="pc-big">{left(BEHIND.variables)}</div>
              <p>variables behind production</p>
            </div>
          </div>
        </div>
      )}

      <p className="pc-sum" aria-live="polite">
        {beat === "oct" ? octSummary : novSummary}
      </p>
    </Panel>
  );
}
