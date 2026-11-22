"use client";

import { useEffect, useRef, useState } from "react";
import { Panel, Seg, useReducedMotion } from "./kit";
import "./enhance-prompt.css";

/**
 * The three designs the team weighed for helping with short prompts, on one
 * prompt box. Nothing is generated and nothing calls a model: every rewrite
 * is written ahead of time.
 */

type Design = "auto" | "enhance" | "nudge";
type Example = { short: string; long: string };
type Outcome = "dropped" | "shipped" | "designed";

const EXAMPLE: Example = {
  short: "hiking boot ad, upbeat",
  long: "A hiker laces up worn leather boots on a tailgate at first light, filmed low at ground level. Quick, bouncy cuts follow the boots over creek stones, switchbacks and a muddy ridge to a bright acoustic guitar track. End on the boots drying by a campfire, the valley going gold behind.",
};

const DESIGNS: { value: Design; label: string; what: string; outcome: Outcome; result: string }[] = [
  {
    value: "auto",
    label: "Auto-enhance",
    what: "Design one: a switch that rewrites your prompt before it's sent.",
    outcome: "dropped",
    result: "Dropped in October 2026",
  },
  {
    value: "enhance",
    label: "Enhance prompt",
    what: "Design two: a button that rewrites your prompt in place, where you can read it and undo it.",
    outcome: "shipped",
    result: "Shipped November 3, 2026",
  },
  {
    value: "nudge",
    label: "Nudge",
    what: "Design three: a caution before Generate when a prompt is short.",
    outcome: "designed",
    result: "Designed as an inline caution",
  },
];

const VERDICT: Record<Design, string> = {
  auto: "You picked Auto-enhance. So did the first rounds: a switch that quietly rewrote the prompt before generating. Then engineering ran an evaluation, and the silent rewrite didn't make better videos. The team dropped it in October 2026, designed and ready, and kept the version people can see.",
  enhance:
    "You picked Enhance prompt. That's the one that shipped, on November 3, 2026. One click rewrites the prompt in place, where you can read it, and Undo sits in a new toast I designed. It won on evidence: an evaluation showed the silent rewrite behind Auto-enhance didn't make better videos.",
  nudge:
    "You picked the nudge. Design review asked for it inline, under the prompt, instead of a modal, so I designed it as a caution with two choices: Enhance prompt or Generate anyway. What shipped on November 3, 2026 was the Enhance prompt button, with Undo in a new toast. Auto-enhance was dropped after the evaluation.",
};

const LOADING_MS = 800;

const countWords = (s: string) => s.trim().split(/\s+/).length;

export function EnhancePrompt() {
  const reduce = useReducedMotion();
  const sentId = "ep-sent";
  const [design, setDesign] = useState<Design>("enhance");
  const [autoOn, setAutoOn] = useState(true);
  const [busy, setBusy] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const [flash, setFlash] = useState(0);
  const [toast, setToast] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [sentOpen, setSentOpen] = useState(false);
  const [said, setSaid] = useState("");
  const [pick, setPick] = useState<Design | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const enhanceBtn = useRef<HTMLButtonElement>(null);
  const generateBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const ex = EXAMPLE;
  const text = enhanced ? ex.long : ex.short;
  const what = DESIGNS.find((d) => d.value === design)?.what;

  let sentLine: string;
  if (design === "auto") {
    sentLine = autoOn
      ? "The prompt you see isn't the prompt that was sent. Auto-enhance rewrote it where nobody could see it."
      : "Sent exactly as written. With the switch off, nothing was rewritten.";
  } else if (enhanced) {
    sentLine = "Sent the prompt on screen. You read the rewrite before it went, and you could undo it.";
  } else if (design === "nudge") {
    sentLine = "Generating anyway. You saw the caution and sent the short prompt as written.";
  } else {
    sentLine = "Sent the short prompt exactly as written.";
  }

  let enhanceLabel = "Enhance prompt";
  if (busy) {
    enhanceLabel = "Enhancing…";
  } else if (enhanced) {
    enhanceLabel = "Enhanced";
  }

  const textClass = ["ep-text", busy && "is-busy", flash > 0 && "is-new"].filter(Boolean).join(" ");

  const reset = () => {
    window.clearTimeout(timer.current);
    setBusy(false);
    setEnhanced(false);
    setFlash(0);
    setToast(false);
    setNudge(false);
    setGenerating(false);
    setSentOpen(false);
    setSaid("");
  };

  const chooseDesign = (d: Design) => {
    reset();
    setDesign(d);
  };

  const toggleAuto = () => {
    reset();
    setAutoOn((on) => !on);
  };

  const enhance = (from: "button" | "nudge") => {
    if (busy || enhanced || generating) {
      return;
    }
    const done = () => {
      setBusy(false);
      setEnhanced(true);
      setFlash((f) => f + 1);
      setNudge(false);
      setToast(true);
      setSaid("Prompt enhanced. Undo is in the toast.");
      if (from === "nudge") {
        generateBtn.current?.focus();
      }
    };
    if (reduce) {
      done();
      return;
    }
    setBusy(true);
    setSaid("Enhancing the prompt.");
    timer.current = window.setTimeout(done, LOADING_MS);
  };

  const undo = () => {
    setEnhanced(false);
    setFlash((f) => f + 1);
    setToast(false);
    setSaid("Original prompt restored.");
    (design === "enhance" ? enhanceBtn : generateBtn).current?.focus();
  };

  const send = () => {
    setNudge(false);
    setToast(false);
    setGenerating(true);
    setSaid(`Generating. ${sentLine}`);
  };

  const generate = () => {
    if (busy || generating) {
      return;
    }
    if (design === "nudge" && !enhanced) {
      setNudge(true);
      setSaid("Short prompts make weaker videos. Enhance prompt, or generate anyway.");
      return;
    }
    send();
  };

  const generateAnyway = () => {
    if (busy) {
      return;
    }
    send();
    generateBtn.current?.focus();
  };

  const startOver = () => {
    reset();
    generateBtn.current?.focus();
  };

  return (
    <Panel className="ep" hint="Rewrites written ahead of time">
      <div className="demo-bar">
        <Seg label="Design" value={design} onChange={chooseDesign} options={DESIGNS.map(({ value, label }) => ({ value, label }))} />
      </div>
      <p className="ep-what">{what}</p>

      <div className="ep-box">
        <div className="ep-box-hd">
          <span className="ep-tool">Text to Video</span>
        </div>
        <p key={flash} className={textClass}>
          {text}
        </p>
        {nudge && (
          <div className="ep-caution">
            <p className="ep-caution-t">
              <span className="ep-bang" aria-hidden="true">
                !
              </span>
              Short prompts make weaker videos
            </p>
            <p className="ep-caution-s">Add who, where and how it ends, or let Enhance prompt write it for you.</p>
            <div className="ep-caution-acts">
              <button type="button" className="demo-btn ep-enh" aria-disabled={busy} onClick={() => enhance("nudge")}>
                <span aria-hidden="true">✦</span> {busy ? "Enhancing…" : "Enhance prompt"}
              </button>
              <button type="button" className="demo-btn" aria-disabled={busy} onClick={generateAnyway}>
                Generate anyway
              </button>
            </div>
          </div>
        )}
        <div className="ep-foot">
          {design === "auto" ? (
            <button type="button" role="switch" aria-checked={autoOn} className="ep-switch" onClick={toggleAuto}>
              <span className="ep-track" aria-hidden="true" />
              Auto-enhance
            </button>
          ) : (
            <span className="ep-count">{countWords(text)} words</span>
          )}
          <div className="ep-acts">
            {design === "enhance" && (
              <button ref={enhanceBtn} type="button" className="demo-btn ep-enh" aria-disabled={busy || enhanced || generating} onClick={() => enhance("button")}>
                <span aria-hidden="true">✦</span> {enhanceLabel}
              </button>
            )}
            <button ref={generateBtn} type="button" className="demo-btn pri" aria-disabled={busy || generating} onClick={generate}>
              {generating ? "Generating…" : "Generate"}
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <div className="ep-toast">
          <span>
            <span aria-hidden="true">✓</span> Prompt enhanced
          </span>
          <button type="button" onClick={undo}>
            Undo
          </button>
        </div>
      )}

      {generating && (
        <div className="ep-gen">
          <div className="ep-gen-hd">
            <span className="ep-gen-k">Generating</span>
            <button type="button" className="ep-link" onClick={startOver}>
              Start over
            </button>
          </div>
          <div className="ep-bar" aria-hidden="true" />
          <p className="ep-gen-p">{sentLine}</p>
          {design === "auto" && autoOn && (
            <>
              <button type="button" className="ep-disc" aria-expanded={sentOpen} aria-controls={sentId} onClick={() => setSentOpen((o) => !o)}>
                What was sent
              </button>
              <div id={sentId} className="ep-sent" hidden={!sentOpen}>
                <span className="ep-sent-k">Rewritten before sending</span>
                <p>{ex.long}</p>
              </div>
            </>
          )}
        </div>
      )}

      <div className="ep-sr" aria-live="polite">
        {said}
      </div>

      <div className="ep-ship">
        <div className="ep-picks">
          <p className="ep-ship-q">Which would you ship?</p>
          <button type="button" className="demo-btn" aria-pressed={pick === design} onClick={() => setPick(design)}>
            {pick === design ? "Your pick" : "Ship this one"}
          </button>
        </div>
        <div aria-live="polite">
          {pick && (
            <div key={pick} className="ep-verdict">
              <p>{VERDICT[pick]}</p>
              <ul className="ep-ledger">
                {DESIGNS.map((d) => (
                  <li key={d.value} data-pick={d.value === pick} data-out={d.outcome}>
                    <span className="ep-led-name">{d.label}</span>
                    <span>{d.result}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}
