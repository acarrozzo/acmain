import { Fragment } from "react";
import { A, isExternal } from "@/components/A";
import { Links } from "@/components/home/Blocks";
import { fronts, type Column, type FrontId, type Item, type Row } from "@/content/fronts";
import { home } from "@/content/home";
import { person } from "@/content/person";
import { site } from "@/content/site";
import type { Category } from "@/content/types";
import { alsoInCategory, categoryById, projectPath } from "@/lib/content";
import { fill, piece, pieceCount, type Piece } from "@/lib/fronts";

/**
 * A front: Home, Design, Games or Music. The page's sentence, centred, then the rows that
 * content/fronts.ts lists for it. The site's bar and footer are drawn by the page around it.
 * Styles: the "fronts" block in app/home.css, every class starting `f-`.
 */
export function Front({ page }: { page: FrontId }) {
  const cat = page === "home" ? undefined : categoryById(page);
  return (
    <>
      <Top page={page} cat={cat} />
      {fronts[page].rows.map((row, i) => (
        <div key={i} className={`f-row${i === 0 ? " f-first" : ""}${row.rule ? " f-rule" : ""}`}>
          <RowOf row={row} page={page} cat={cat} />
        </div>
      ))}
    </>
  );
}

function Top({ page, cat }: { page: FrontId; cat?: Category }) {
  if (!cat) return <div className="f-top"><h1 className="f-h1"><Links s={home.h1} /></h1></div>;
  const top = fronts[page].top;
  return (
    <div className="f-top">
      {top.kicker && <div className="f-lab f-acc f-kick">{cat.name} · {pieceCount(cat.id)} pieces</div>}
      <h1 className="f-h1">{cat.headline}</h1>
      {top.intro && cat.intro[0] && <p className="f-lede">{cat.intro[0]}</p>}
    </div>
  );
}

function RowOf({ row, page, cat }: { row: Row; page: FrontId; cat?: Category }) {
  switch (row.style) {
    case "three-cols":
      return (
        <section className="f-c3">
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
            <div className="f-lab f-acc">{row.label}</div>
            <h2 className="f-title"><a href={p.href}>{p.name}</a></h2>
            <p>{p.line}</p>
            {pr?.facts && pr.facts.length > 0 && (
              <dl className="f-facts">
                {pr.facts.map((f) => <Fragment key={f.label}><dt className="f-lab">{f.label}</dt><dd>{f.value}</dd></Fragment>)}
              </dl>
            )}
            {pr?.tags && <div className="f-lab">{pr.tags.join(" · ")}</div>}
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

/** A picture over a name and a line: the first piece of a side column. */
function Story({ p, first }: { p: Piece; first: boolean }) {
  return (
    <Box p={p} className={`f-story${first ? " f-1st" : ""}`}>
      <Pic p={p} />
      <h3>{p.name}</h3>
      {p.line && <p>{p.line}</p>}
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

/** A thumbnail beside a name and a line. `look` picks the size: "f-l" large, "f-s" small, "f-cnt" small with a count line. */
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
  return (
    <div className={side}>
      <div className="f-collab">
        <span className="f-lab">{c.label}</span>
        {c.link && <A className="f-lab f-collink" href={c.link.href}>{fill(c.link.label, list.length)}{!isExternal(c.link.href) && " →"}</A>}
      </div>
      {c.show === "story"
        ? list.map((p, i) => (i === 0 ? <Story key={p.key} p={p} first /> : <Headline key={p.key} p={p} />))
        : list.map((p) => <ThumbRow key={p.key} p={p} look={c.show === "counts" ? "f-cnt" : "f-s"} />)}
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
