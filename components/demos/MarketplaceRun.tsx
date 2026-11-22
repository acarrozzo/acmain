"use client";

import { useState, type ReactNode } from "react";
import { Panel, Seg } from "./kit";
import "./marketplace-run.css";

/**
 * One invented production through QuickFrame Marketplace, seen from the brand
 * and maker sides at once, and the same job as an illustrated email thread
 * for the way it ran before. The brand, makers, prices and emails are made up.
 */

type View = "run" | "old";
type MakerId = "northlight" | "kettle" | "fieldwork";
type Maker = { id: MakerId; name: string; initials: string; price: number; pitch: string; samples: number };
type Revision = "note" | "v2" | "approved";
type Lane = "brand" | "staff" | "makers";
type Mail = { kind: "mail"; from: Lane; to: Lane; fromName: string; toName: string; subject: string } | { kind: "matched" };

const BRAND = "Kings Trail Co.";
const STEPS = ["Brief", "Bids", "Choose", "Revise", "Deliver"] as const;
const CHOOSE = 2;
const LAST = STEPS.length - 1;

const CAPTIONS: string[] = [
  "Kings Trail Co. builds a brief. Matched makers see it in the same workspace.",
  "Makers bid with a price, a pitch and examples of their work.",
  "Kings Trail chooses from a ranked list.",
  "Feedback lands on one deliverable. Upload v2 as the maker, then approve it as the brand.",
  "Kings Trail downloads the finished files from the same place the maker uploaded them.",
];

const MAKERS: Maker[] = [
  { id: "northlight", name: "Northlight Films", initials: "NF", price: 11200, pitch: "Real trails at first light, shot by a crew that hikes them.", samples: 8 },
  { id: "kettle", name: "Kettle & Pine", initials: "KP", price: 9400, pitch: "A small crew with a warm, documentary feel.", samples: 5 },
  { id: "fieldwork", name: "Fieldwork Studio", initials: "FS", price: 12000, pitch: "Drone-led adventure cuts with a cinematic grade.", samples: 6 },
];

const FILES = [
  { label: "30 s spot", name: "fall-30s-final.mp4" },
  { label: "15 s cutdown", name: "fall-15s-final.mp4" },
];

const LANES: { id: Lane; label: string }[] = [
  { id: "brand", label: "Brand" },
  { id: "staff", label: "QuickFrame staff" },
  { id: "makers", label: "Makers" },
];
const LANE_INDEX: Record<Lane, number> = { brand: 0, staff: 1, makers: 2 };

const THREAD: Mail[] = [
  { kind: "mail", from: "brand", to: "staff", fromName: "Kings Trail", toName: "QuickFrame", subject: "Need a fall spot, 30 s and 15 s" },
  { kind: "mail", from: "staff", to: "makers", fromName: "QuickFrame", toName: "Makers", subject: "Anyone free for an outdoor brand?" },
  { kind: "mail", from: "makers", to: "staff", fromName: "A maker", toName: "QuickFrame", subject: "Re: Maybe. What's the budget?" },
  { kind: "mail", from: "makers", to: "staff", fromName: "Another maker", toName: "QuickFrame", subject: "Re: Reel and rates attached" },
  { kind: "mail", from: "staff", to: "brand", fromName: "QuickFrame", toName: "Kings Trail", subject: "Fwd: Three makers to look at" },
  { kind: "mail", from: "brand", to: "staff", fromName: "Kings Trail", toName: "QuickFrame", subject: "Re: Fwd: Any more samples?" },
  { kind: "matched" },
  { kind: "mail", from: "staff", to: "makers", fromName: "QuickFrame", toName: "The maker", subject: "You're on. Brief attached" },
  { kind: "mail", from: "makers", to: "staff", fromName: "The maker", toName: "QuickFrame", subject: "v1 is up, link inside" },
  { kind: "mail", from: "staff", to: "brand", fromName: "QuickFrame", toName: "Kings Trail", subject: "Fwd: v1 for review" },
  { kind: "mail", from: "brand", to: "staff", fromName: "Kings Trail", toName: "QuickFrame", subject: "Re: Fwd: Brighter opening on the 15?" },
  { kind: "mail", from: "staff", to: "makers", fromName: "QuickFrame", toName: "The maker", subject: "Fwd: Re: Fwd: Notes" },
  { kind: "mail", from: "makers", to: "staff", fromName: "The maker", toName: "QuickFrame", subject: "Final files, link expires Friday" },
];
const FIRST_SHOWN = 4;

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

function Pane({ side, title, sub, step, children }: { side: "brand" | "maker"; title: string; sub: string; step: number; children: ReactNode }) {
  return (
    <section className="mr-pane" data-side={side} aria-label={`What the ${side} sees`}>
      <div className="mr-who">
        <span className="mr-who-k">{title}</span>
        <span className="mr-who-s">{sub}</span>
      </div>
      <div key={step} className="mr-body">
        {children}
      </div>
    </section>
  );
}

function Done({ label }: { label: string }) {
  return (
    <>
      <span aria-hidden="true">✓</span> {label}
    </>
  );
}

function MailRow({ mail }: { mail: Extract<Mail, { kind: "mail" }> }) {
  const from = LANE_INDEX[mail.from];
  const to = LANE_INDEX[mail.to];
  const left = Math.min(from, to);
  const leftName = from < to ? mail.fromName : mail.toName;
  const rightName = from < to ? mail.toName : mail.fromName;
  return (
    <li className="mr-mail" data-pair={left === 0 ? "l" : "r"} data-sender={from < to ? "l" : "r"}>
      <span className="mr-mail-meta">
        <span aria-hidden="true">
          {leftName} {from < to ? "→" : "←"} {rightName}
        </span>
        <span className="mr-sr">
          {mail.fromName} to {mail.toName}:
        </span>
      </span>
      <span className="mr-mail-subj">{mail.subject}</span>
    </li>
  );
}

export function MarketplaceRun() {
  const [view, setView] = useState<View>("run");
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState<MakerId | null>(null);
  const [rev, setRev] = useState<Revision>("note");
  const [saved, setSaved] = useState<string[]>([]);
  const [shown, setShown] = useState(FIRST_SHOWN);

  const chosen = MAKERS.find((m) => m.id === pick);
  const isLocked = (i: number) => i > CHOOSE && !chosen;
  const threadDone = shown >= THREAD.length;

  let caption = CAPTIONS[step];
  if (step === CHOOSE) {
    caption = chosen ? `${CAPTIONS[step]} You chose ${chosen.name}.` : `${CAPTIONS[step]} Pick a maker to go on.`;
  }

  const go = (i: number) => {
    if (!isLocked(i)) {
      setStep(i);
    }
  };

  const restart = () => {
    setStep(0);
    setPick(null);
    setRev("note");
    setSaved([]);
  };

  const next = () => {
    if (step === LAST) {
      restart();
      return;
    }
    go(step + 1);
  };

  const back = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const save = (name: string) => {
    setSaved((s) => (s.includes(name) ? s : [...s, name]));
  };

  let brand: ReactNode = null;
  let maker: ReactNode = null;

  if (step === 0) {
    brand = (
      <>
        <div className="mr-card">
          <span className="mr-k">Brief</span>
          <p className="mr-title">Fall trail campaign</p>
          <dl className="mr-dl">
            <div>
              <dt>Deliverables</dt>
              <dd>30 s spot, 15 s cutdown</dd>
            </div>
            <div>
              <dt>Budget</dt>
              <dd>$8,000 to $12,000</dd>
            </div>
            <div>
              <dt>Look</dt>
              <dd>Real trails, early light</dd>
            </div>
          </dl>
        </div>
        <span className="mr-status" data-tone="ok">
          Posted to matched makers
        </span>
      </>
    );
    maker = (
      <>
        <p className="mr-line">A new brief matches your work.</p>
        <div className="mr-card">
          <span className="mr-k">{BRAND}</span>
          <p className="mr-title">Fall trail campaign</p>
          <p className="mr-small">A 30 s spot and a 15 s cutdown. $8,000 to $12,000.</p>
        </div>
        <div className="mr-faces">
          {MAKERS.map((m) => (
            <span key={m.id} className="mr-face" aria-hidden="true">
              {m.initials}
            </span>
          ))}
          <span className="mr-small">Sent to each matched maker</span>
        </div>
      </>
    );
  } else if (step === 1) {
    brand = (
      <>
        <p className="mr-line">Three bids in.</p>
        <ul className="mr-rows">
          {MAKERS.map((m) => (
            <li key={m.id}>
              <span className="mr-face" aria-hidden="true">
                {m.initials}
              </span>
              <span className="mr-name">{m.name}</span>
              <span className="mr-price">{money(m.price)}</span>
            </li>
          ))}
        </ul>
        <p className="mr-small">Each comes with a pitch and samples, ready to compare.</p>
      </>
    );
    maker = (
      <>
        {MAKERS.map((m) => (
          <div key={m.id} className="mr-card">
            <div className="mr-row">
              <span className="mr-name">{m.name}</span>
              <span className="mr-price">{money(m.price)}</span>
            </div>
            <p className="mr-pitch">{m.pitch}</p>
            <div className="mr-row">
              <span className="mr-meta">{m.samples} samples</span>
              <span className="mr-status" data-tone="ok">
                Bid sent
              </span>
            </div>
          </div>
        ))}
      </>
    );
  } else if (step === CHOOSE) {
    brand = (
      <ol className="mr-rank" aria-label="Bids, ranked">
        {MAKERS.map((m, i) => (
          <li key={m.id} className="mr-card" data-chosen={pick === m.id} data-dim={pick !== null && pick !== m.id}>
            <div className="mr-row">
              <span className="mr-name">
                <span className="mr-rk" aria-hidden="true">
                  {i + 1}
                </span>
                {m.name}
              </span>
              <span className="mr-price">{money(m.price)}</span>
            </div>
            <p className="mr-pitch">{m.pitch}</p>
            <div className="mr-row">
              <span className="mr-meta">{m.samples} samples</span>
              <button type="button" className="demo-btn mr-choose" aria-pressed={pick === m.id} aria-label={`Choose ${m.name}`} onClick={() => setPick(m.id)}>
                {pick === m.id ? "Chosen" : "Choose"}
              </button>
            </div>
          </li>
        ))}
      </ol>
    );
    maker = (
      <>
        <p className="mr-line">{chosen ? `${chosen.name} got the job.` : "Waiting for Kings Trail to choose."}</p>
        <ul className="mr-rows">
          {MAKERS.map((m) => {
            let tone = "wait";
            let label = "Waiting";
            if (chosen) {
              tone = chosen.id === m.id ? "ok" : "off";
              label = chosen.id === m.id ? "Hired" : "Not this time";
            }
            return (
              <li key={m.id}>
                <span className="mr-face" aria-hidden="true">
                  {m.initials}
                </span>
                <span className="mr-name">{m.name}</span>
                <span className="mr-status" data-tone={tone}>
                  {label}
                </span>
              </li>
            );
          })}
        </ul>
      </>
    );
  } else if (step === 3 && chosen) {
    let cutTone = "warn";
    let cutLabel = "Changes asked";
    if (rev === "v2") {
      cutTone = "wait";
      cutLabel = "Ready to review";
    } else if (rev === "approved") {
      cutTone = "ok";
      cutLabel = "Approved";
    }
    brand = (
      <>
        <ul className="mr-deliv" aria-label="Deliverables">
          <li>
            <span className="mr-name">30 s spot</span>
            <span className="mr-ver">v1</span>
            <span className="mr-status" data-tone="ok">
              Approved
            </span>
          </li>
          <li>
            <span className="mr-name">15 s cutdown</span>
            <span className="mr-ver">{rev === "note" ? "v1" : "v2"}</span>
            <span className="mr-status" data-tone={cutTone}>
              {cutLabel}
            </span>
          </li>
        </ul>
        <div className="mr-note">
          <span className="mr-k">Your note on the 15 s cutdown</span>
          <p>Brighten the opening shot.</p>
        </div>
        {rev === "note" ? (
          <p className="mr-small">Waiting for v2.</p>
        ) : (
          <>
            <div className="mr-msg">
              <span className="mr-k">{chosen.name}</span>
              <p>Brightened the first two seconds. v2 is up.</p>
            </div>
            <button type="button" className="demo-btn pri mr-act" aria-disabled={rev === "approved"} onClick={() => setRev("approved")}>
              {rev === "approved" ? <Done label="Approved" /> : "Approve v2"}
            </button>
          </>
        )}
      </>
    );
    maker = (
      <>
        <div className="mr-note">
          <span className="mr-k">Kings Trail, on the 15 s cutdown</span>
          <p>Brighten the opening shot.</p>
        </div>
        <ul className="mr-deliv" aria-label="Versions">
          <li>
            <span className="mr-name">15 s cutdown</span>
            <span className="mr-ver">v1</span>
            <span className="mr-status" data-tone={rev === "note" ? "warn" : "off"}>
              {rev === "note" ? "Changes asked" : "Replaced"}
            </span>
          </li>
          {rev !== "note" && (
            <li>
              <span className="mr-name">15 s cutdown</span>
              <span className="mr-ver">v2</span>
              <span className="mr-status" data-tone={rev === "approved" ? "ok" : "wait"}>
                {rev === "approved" ? "Approved" : "Uploaded"}
              </span>
            </li>
          )}
        </ul>
        <button type="button" className="demo-btn pri mr-act" aria-disabled={rev !== "note"} onClick={() => setRev((r) => (r === "note" ? "v2" : r))}>
          {rev === "note" ? "Upload v2" : <Done label="v2 uploaded" />}
        </button>
      </>
    );
  } else if (step === LAST && chosen) {
    brand = (
      <>
        <p className="mr-line">Final files</p>
        <ul className="mr-files">
          {FILES.map((f) => (
            <li key={f.name}>
              <span className="mr-file">
                <span className="mr-name">{f.label}</span>
                <span className="mr-fname">{f.name}</span>
              </span>
              <button type="button" className="demo-btn" aria-label={`Download ${f.label}`} onClick={() => save(f.name)}>
                {saved.includes(f.name) ? <Done label="Downloaded" /> : "Download"}
              </button>
            </li>
          ))}
        </ul>
        <p className="mr-small" aria-live="polite">
          {saved.length > 0 ? "A pretend download. Nothing leaves this page." : ""}
        </p>
      </>
    );
    maker = (
      <>
        <p className="mr-line">Delivered to Kings Trail</p>
        <ul className="mr-files">
          {FILES.map((f) => (
            <li key={f.name}>
              <span className="mr-file">
                <span className="mr-name">{f.label}</span>
                <span className="mr-fname">{f.name}</span>
              </span>
              <span className="mr-status" data-tone="ok">
                Final
              </span>
            </li>
          ))}
        </ul>
        <p className="mr-small">Kings Trail downloads what you uploaded, from the same place.</p>
      </>
    );
  }

  return (
    <Panel className="mr" hint="Invented brand, makers and prices">
      <div className="demo-bar">
        <Seg
          label="How the job runs"
          value={view}
          onChange={setView}
          options={[
            { value: "run", label: "With Marketplace" },
            { value: "old", label: "The old way" },
          ]}
        />
      </div>

      {view === "run" ? (
        <>
          <ol className="mr-steps" data-step={step} aria-label="Production steps">
            {STEPS.map((s, i) => {
              let state = "next";
              if (i < step) {
                state = "done";
              } else if (i === step) {
                state = "now";
              }
              return (
                <li key={s}>
                  <button
                    type="button"
                    className="mr-step"
                    data-state={state}
                    aria-current={i === step ? "step" : undefined}
                    aria-disabled={isLocked(i)}
                    title={isLocked(i) ? "Choose a maker first" : undefined}
                    onClick={() => go(i)}
                  >
                    <span className="mr-dot" aria-hidden="true">
                      {i < step ? "✓" : i + 1}
                    </span>
                    {s}
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="mr-cap" aria-live="polite">
            {caption}
          </p>
          <div className="mr-panes">
            <Pane side="brand" title="Brand" sub={BRAND} step={step}>
              {brand}
            </Pane>
            <Pane side="maker" title={chosen && step > CHOOSE ? "Maker" : "Makers"} sub={chosen && step > CHOOSE ? chosen.name : "Three matched"} step={step}>
              {maker}
            </Pane>
          </div>
          <div className="demo-bar">
            <span className="mr-count">
              Step {step + 1} of {STEPS.length}
            </span>
            <div className="mr-nav-btns">
              <button type="button" className="demo-btn" aria-disabled={step === 0} onClick={back}>
                Back
              </button>
              <button type="button" className="demo-btn pri" aria-disabled={step === CHOOSE && !chosen} onClick={next}>
                {step === LAST ? "Run it again" : `Next: ${STEPS[step + 1]}`}
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="mr-old">
          <span className="mr-tag">An illustration, not a record</span>
          <div className="mr-lanes" aria-hidden="true">
            {LANES.map((l) => (
              <span key={l.id} data-lane={l.id}>
                {l.label}
              </span>
            ))}
          </div>
          <ol className="mr-thread" aria-label="The same job as an email thread, illustrated" aria-live="polite">
            {THREAD.slice(0, shown).map((m, i) =>
              m.kind === "matched" ? (
                <li key={i} className="mr-matched">
                  <span>Matched by hand</span>
                </li>
              ) : (
                <MailRow key={i} mail={m} />
              ),
            )}
          </ol>
          {threadDone && <p className="mr-end">Before Marketplace, QuickFrame staff matched brands with makers by hand, and much of the work ran through email. Marketplace put both sides in one workspace.</p>}
          <div className="demo-bar">
            <span className="mr-small">Every message goes through the middle.</span>
            <div className="mr-nav-btns">
              <button type="button" className="demo-btn" aria-disabled={threadDone} onClick={() => setShown(THREAD.length)}>
                Show all
              </button>
              {threadDone ? (
                <button type="button" className="demo-btn pri" onClick={() => setShown(FIRST_SHOWN)}>
                  Start over
                </button>
              ) : (
                <button type="button" className="demo-btn pri" onClick={() => setShown((n) => Math.min(n + 1, THREAD.length))}>
                  Next email
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}
