import { Fragment } from "react";
import { A, isExternal } from "@/components/A";
import { Links } from "@/components/home/Blocks";
import { tops, TOP_LOOKS } from "@/content/front-tops";
import { fronts, type Column, type FrontId, type Item, type LeadLook, type Row } from "@/content/fronts";
import { home } from "@/content/home";
import { person } from "@/content/person";
import { site } from "@/content/site";
import type { Category } from "@/content/types";
import { alsoInCategory, categoryById, projectPath } from "@/lib/content";
import { DEV_TOOLS } from "@/lib/dev";
import { fill, piece, pieceCount, type Piece } from "@/lib/fronts";
import { FrontTune, type TuneGroup } from "./FrontTune";

/** The lockup's three ways of drawing its side pieces, and the top item's sizes: what the temporary picker offers. */
const COLS: { id: "pictures" | "thumbs" | "thumbs-r"; label: string }[] = [
  { id: "thumbs-r", label: "Large first, small pictures on the right" },
  { id: "thumbs", label: "Large first, small after" },
  { id: "pictures", label: "All large" },
];
const LEADS: { id: LeadLook; label: string }[] = [
  { id: "row", label: "Row, small picture" },
  { id: "row-m", label: "Row, medium picture" },
  { id: "row-l", label: "Row, large picture" },
  { id: "slim", label: "Slim panel" },
  { id: "banner", label: "Banner" },
  { id: "panel", label: "Panel (was)" },
];
const isPictured = (c: Column) => c.show === "pictures" || c.show === "thumbs" || c.show === "thumbs-r";

/**
 * A front: Home, Design, Games or Music. The page's top, then the rows that content/fronts.ts lists
 * for it. The site's bar and footer are drawn by the page around it.
 * Styles: the "fronts" block in app/home.css, every class starting `f-`.
 *
 * The options a front has (how its top is set and worded, how the lockup draws its side pieces, how
 * large the top item is) sit on `main` as attributes and the styles read them. In development every
 * option is drawn, so the temporary picker can flip between them; the live site draws only the ones
 * content/fronts.ts names.
 */
export function Front({ page }: { page: FrontId }) {
  const cat = page === "home" ? undefined : categoryById(page);
  const f = fronts[page];
  const lockup = f.rows.find((r) => r.style === "three-cols" && isPictured(r.left));
  const cols = lockup?.style === "three-cols" ? lockup.left.show : undefined;
  const capsule = f.rows.find((r) => r.style === "capsule");
  const lead = capsule?.style === "capsule" ? capsule.look : undefined;

  const groups: TuneGroup[] = [
    { key: "top", label: "Top look", options: TOP_LOOKS.map((l) => ({ id: l.id, label: l.name })), initial: f.top.look },
    { key: "copy", label: "Top text", options: tops[page].map((t) => ({ id: t.id, label: `${t.id} ${t.name}` })), initial: f.top.copy },
    ...(cols ? [{ key: "cols", label: "Lockup", options: COLS, initial: cols }] : []),
    ...(lead ? [{ key: "lead", label: "Top item", options: LEADS, initial: lead }] : []),
  ];

  return (
    <main className="home h-wide front" data-top={f.top.look} data-copy={f.top.copy} data-cols={cols} data-lead={lead}>
      <Top page={page} cat={cat} />
      {f.rows.map((row, i) => (
        <div key={i} className={`f-row${i === 0 ? " f-first" : ""}${row.rule ? " f-rule" : ""}`}>
          <RowOf row={row} page={page} cat={cat} />
        </div>
      ))}
      {DEV_TOOLS && <FrontTune page={page} groups={groups} />}
    </main>
  );
}

/**
 * The top: a small line on the practice fronts, then the page's wording in the look content/fronts.ts
 * names. A look sets either the short headline or the full sentence as the page's heading, with or
 * without the supporting line.
 */
function Top({ page, cat }: { page: FrontId; cat?: Category }) {
  const top = fronts[page].top;
  const look = TOP_LOOKS.find((l) => l.id === top.look) ?? TOP_LOOKS[0];
  const sets = DEV_TOOLS ? tops[page] : tops[page].filter((t) => t.id === top.copy);
  return (
    <div className="f-top">
      {top.kicker && cat && <div className="f-lab f-acc f-kick">{cat.name} · {pieceCount(cat.id)} pieces</div>}
      {sets.map((t) => (
        <div key={t.id} className="f-copy" data-set={t.id}>
          {(DEV_TOOLS || look.main === "head") && <h1 className="f-h1 f-head"><Links s={t.head} /></h1>}
          {(DEV_TOOLS || look.main === "sentence") && <h1 className="f-h1 f-sent"><Links s={t.sentence} /></h1>}
          {(DEV_TOOLS || look.line) && <p className="f-sup"><Links s={t.line} /></p>}
        </div>
      ))}
    </div>
  );
}

function RowOf({ row, page, cat }: { row: Row; page: FrontId; cat?: Category }) {
  switch (row.style) {
    case "three-cols":
      return (
        <section className={`f-c3${isPictured(row.left) || isPictured(row.right) ? " f-c3-pic" : ""}`}>
          <Col c={row.left} side="f-lft" cat={cat} />
          <Centre c={row.centre} page={page} />
          <Col c={row.right} side="f-rgt" cat={cat} />
        </section>
      );
    case "lead-side": {
      const p = piece(row.lead);
      return (
        <section className="f-ls">
          <div className="f-ls-lead">
            <a href={p.href}><Pic p={p} eager /></a>
            <div className="f-lab f-acc f-kind">{p.kind}</div>
            <h2 className="f-title"><a href={p.href}>{p.name}</a></h2>
            <p className="f-line">{p.line}</p>
            {row.note && <p className="f-note">{row.note}</p>}
          </div>
          <div className="f-ls-side">
            {row.side.map(piece).map((s, i) => <Story key={s.key} p={s} first={i === 0} />)}
          </div>
        </section>
      );
    }
    case "capsule": {
      const p = piece(row.lead);
      const pr = p.project;
      return (
        <section className="f-cap">
          <a className="f-cap-pic" href={p.href} aria-hidden="true" tabIndex={-1}>
            {p.image && <img src={p.image} alt="" />}
          </a>
          <div className="f-cap-body">
            <div className="f-cap-text">
              <div className="f-lab f-acc">{row.label}</div>
              <h2 className="f-title"><a href={p.href}>{p.name}</a></h2>
              <p>{p.line}</p>
              {pr?.facts && pr.facts.length > 0 && (
                <dl className="f-facts">
                  {pr.facts.map((f) => <Fragment key={f.label}><dt className="f-lab">{f.label}</dt><dd>{f.value}</dd></Fragment>)}
                </dl>
              )}
              {pr?.tags && <div className="f-lab f-tags">{pr.tags.join(" · ")}</div>}
            </div>
            <div className="f-cap-end"><Cta p={p} /></div>
          </div>
        </section>
      );
    }
    case "cards":
      return (
        <>
          <Head heading={row.heading} meta={row.meta} metaHref={row.metaHref} count={row.items.length} />
          <div className={`f-grid f-x${row.across}`}>
            {row.items.map(piece).map((p) => <Card key={p.key} p={p} />)}
          </div>
          <Also label={row.alsoLabel} items={row.also} />
        </>
      );
    case "cover-strip":
      return (
        <>
          <Head heading={row.heading} meta={row.meta} metaHref={row.metaHref} count={row.items.length} />
          <div className="f-covers" style={{ "--n": Math.max(5, Math.min(8, row.items.length)) } as React.CSSProperties}>
            {row.items.map(piece).map((p) => <Card key={p.key} p={p} line={false} count={row.counts} />)}
          </div>
          <Also label={row.alsoLabel} items={row.also} />
        </>
      );
    case "thumb-rows":
      return (
        <>
          <Head heading={row.heading} meta={row.meta} metaHref={row.metaHref} count={row.items.length} />
          <div className="f-rows">
            {row.items.map(piece).map((p) => <ThumbRow key={p.key} p={p} look={row.size === "l" ? "f-l" : ""} />)}
          </div>
        </>
      );
    case "headlines":
      return (
        <>
          <Head heading={row.heading} meta={row.meta} metaHref={row.metaHref} count={row.items.length} />
          <div className="f-rows">
            {row.items.map(piece).map((p) => <Headline key={p.key} p={p} />)}
          </div>
        </>
      );
    case "what-intro":
      return cat ? <What cat={cat} /> : null;
    case "about":
      return <AboutRow />;
  }
}

/* ---------- small parts ---------- */

/** A piece's picture, or its letters on a tile when it has none. The name is always beside it, so the picture carries no alt text. */
function Pic({ p, eager = false }: { p: Piece; eager?: boolean }) {
  const cls = `f-pic${p.square ? " f-sq" : ""}`;
  if (!p.image) return <div className={`${cls} f-tile`} aria-hidden="true">{p.mark}</div>;
  return <img className={`${cls}${p.focus === "top" ? " f-at-top" : ""}`} src={p.image} alt="" loading={eager ? "eager" : "lazy"} />;
}

/** A link to the piece's page, or a plain box when it has no page yet. */
function Box({ p, className, children }: { p: Piece; className: string; children: React.ReactNode }) {
  return p.href ? <a className={className} href={p.href}>{children}</a> : <div className={className}>{children}</div>;
}

function Head({ heading, meta, metaHref, count }: { heading: string; meta?: string; metaHref?: string; count: number }) {
  const text = meta ? fill(meta, count) : "";
  return (
    <div className="f-sh">
      <h2>{heading}</h2>
      {text && (metaHref ? <A className="f-lab f-meta" href={metaHref}>{text}</A> : <span className="f-lab f-meta">{text}</span>)}
    </div>
  );
}

function Card({ p, line = true, count = false }: { p: Piece; line?: boolean; count?: boolean }) {
  return (
    <Box p={p} className="f-card">
      <Pic p={p} />
      <h3>{p.name}</h3>
      {line && p.line && <p>{p.line}</p>}
      {count && p.count && <div className="f-lab f-count">{p.count}</div>}
    </Box>
  );
}

/** A picture over a name and a line. `kind` swaps the line for the piece's kind as a small label over the name: a picture, a label, a name. */
function Story({ p, first, kind = false }: { p: Piece; first: boolean; kind?: boolean }) {
  return (
    <Box p={p} className={`f-story${first ? " f-1st" : ""}${kind ? " f-kinded" : ""}`}>
      <Pic p={p} />
      {kind && <div className="f-lab">{p.kind}</div>}
      <h3>{p.name}</h3>
      {!kind && p.line && <p>{p.line}</p>}
    </Box>
  );
}

function Headline({ p }: { p: Piece }) {
  return (
    <Box p={p} className="f-hl">
      <b>{p.name}</b>
      {p.line && <span>{p.line}</span>}
    </Box>
  );
}

/** A thumbnail beside a name and a line. `look` picks the size: "f-l" large, "f-t" a side column's (with "f-r", the thumbnail on the right), "f-s" small, "f-cnt" small with a count line. */
function ThumbRow({ p, look }: { p: Piece; look: string }) {
  return (
    <Box p={p} className={`f-trow${look ? ` ${look}` : ""}`}>
      <Pic p={p} />
      <div>
        <h3>{p.name}</h3>
        {p.line && <p>{p.line}</p>}
        {look === "f-cnt" && <div className="f-lab f-count">{p.count ?? p.kind}</div>}
      </div>
    </Box>
  );
}

/** "Also  A · B · C": the pieces a row names without drawing. */
function Also({ label = "Also", items }: { label?: string; items?: Item[] }) {
  if (!items?.length) return null;
  return (
    <p className="f-also">
      <span className="f-lab">{label}</span>
      {items.map(piece).map((p, i) => (
        <Fragment key={p.key}>
          {i > 0 && <i aria-hidden="true"> · </i>}
          {p.href ? <a href={p.href}>{p.name}</a> : <span>{p.name}</span>}
        </Fragment>
      ))}
    </p>
  );
}

/** The piece's main action as a button. A project with nowhere to send people yet shows its status beside a link to its page. */
function Cta({ p }: { p: Piece }) {
  const cta = p.project?.cta;
  return (
    <div className="f-cta">
      {cta?.href ? <A className="f-btn" href={cta.href}>{cta.label}</A> : <a className="f-btn" href={p.href}>Open {p.name} →</a>}
      {cta && !cta.href && <span className="f-lab">{cta.label}</span>}
    </div>
  );
}

function NowPlaying() {
  const np = person.nowPlaying;
  return (
    <div className="f-np">
      <div>
        <div className="f-lab">Now playing</div>
        <b>{np.title}</b>
        <span>{np.by} · {np.note}</span>
      </div>
      <Play />
    </div>
  );
}

function Play() {
  const np = person.nowPlaying;
  return (
    <A className="f-play" href={np.href} mark={false} aria-label={`Play ${np.title} at AC Music (opens in a new tab)`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>
    </A>
  );
}

/* ---------- the larger rows ---------- */

function Col({ c, side, cat }: { c: Column; side: "f-lft" | "f-rgt"; cat?: Category }) {
  const list = c.items.map(piece);
  const draw = (show: Column["show"]) => {
    if (show === "pictures") return list.map((p, i) => <Story key={p.key} p={p} first={i === 0} kind />);
    if (show === "thumbs-r") return list.map((p, i) => (i === 0 ? <Story key={p.key} p={p} first /> : <ThumbRow key={p.key} p={p} look="f-t f-r" />));
    if (show === "thumbs") return list.map((p, i) => (i === 0 ? <Story key={p.key} p={p} first /> : <ThumbRow key={p.key} p={p} look="f-t" />));
    if (show === "story") return list.map((p, i) => (i === 0 ? <Story key={p.key} p={p} first /> : <Headline key={p.key} p={p} />));
    return list.map((p) => <ThumbRow key={p.key} p={p} look={show === "counts" ? "f-cnt" : "f-s"} />);
  };
  /** A pictured column can be drawn three ways. In development all are there and the picker shows one. */
  const ways: Column["show"][] = isPictured(c) && DEV_TOOLS ? ["thumbs-r", "thumbs", "pictures"] : [c.show];
  return (
    <div className={side}>
      <div className="f-collab">
        <span className="f-lab">{c.label}</span>
        {c.link && <A className="f-lab f-collink" href={c.link.href}>{fill(c.link.label, list.length)}{!isExternal(c.link.href) && " →"}</A>}
      </div>
      {ways.map((w) => <div key={w} className="f-list" data-cols={isPictured(c) ? w : undefined}>{draw(w)}</div>)}
      {c.aside === "intro" && cat?.intro[0] && <p className="f-aside">{cat.intro[0]}</p>}
    </div>
  );
}

function Centre({ c, page }: { c: Extract<Row, { style: "three-cols" }>["centre"]; page: FrontId }) {
  const p = piece(c.project);
  const pr = p.project;
  /** On the home page the lead says which practice it is from. */
  const kind = page === "home" && pr ? `${categoryById(pr.category).name} · ${p.kind}` : p.kind;
  return (
    <div className="f-mid">
      <a className={p.square ? "f-lead-sq" : undefined} href={p.href}><Pic p={p} eager /></a>
      <div className="f-lab f-acc f-kind">{kind}</div>
      <h2 className="f-title"><a href={p.href}>{p.name}</a></h2>
      <p className="f-line">{p.line}</p>
      {c.note && <p className="f-note">{c.note}</p>}
      {c.playing && <NowPlaying />}
      {c.button && <Cta p={p} />}
      {c.button && pr?.tags && <div className="f-lab f-tags">{pr.tags.join(" · ")}</div>}
      <Also label="Notes" items={c.notes} />
    </div>
  );
}

function What({ cat }: { cat: Category }) {
  const s = cat.sections?.[0];
  const guests = alsoInCategory(cat);
  return (
    <>
      <div className="f-sh"><h2>{s?.title ?? "What I do"}</h2></div>
      <div className="f-what">
        <div className="f-what-intro">
          <p>{cat.intro[0]}</p>
          <div className="f-lab f-links">
            {cat.elsewhere?.map((l) => <A key={l.href} href={l.href}>{l.label}</A>)}
            <span>{site.email}</span>
          </div>
        </div>
        <div className="f-what-list">
          {s?.items.map((it) => <div key={it.name}><h3>{it.name}</h3><p>{it.text}</p></div>)}
        </div>
      </div>
      {guests.length > 0 && (
        <p className="f-also">
          <span className="f-lab">Also here</span>
          {guests.map((g, i) => <Fragment key={g.slug}>{i > 0 && <i aria-hidden="true"> · </i>}<a href={projectPath(g)}>{g.name}</a></Fragment>)}
        </p>
      )}
    </>
  );
}

function AboutRow() {
  const np = person.nowPlaying;
  return (
    <section className="f-about">
      <div>
        <div className="f-lab">About</div>
        <div className="f-ab">
          <img src={person.portrait} alt={person.name} loading="lazy" />
          <div>
            <p><Links s={home.about} /></p>
            <div className="f-lab f-links">
              <a href="/about">The long version →</a>
              <span>{site.email}</span>
              <A href={person.linkedin}>LinkedIn</A>
            </div>
          </div>
        </div>
      </div>
      <div>
        <div className="f-lab">Now playing</div>
        <div className="f-now">
          <img src={np.art} alt="" loading="lazy" />
          <div><b>{np.title}</b><span>{np.by} · {np.note} · from AC Music</span></div>
          <Play />
        </div>
      </div>
    </section>
  );
}
