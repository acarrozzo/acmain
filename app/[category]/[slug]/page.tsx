import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { A } from "@/components/A";
import { Preview } from "@/components/home/Preview";
import { CompactRows, Rows } from "@/components/home/Sections";
import { Fig, Gallery, Story, Vids } from "@/components/Story";
import { MediaPicks } from "@/components/MediaTune";
import { isDemo, isFigure, isHeading, isVideo, type Video } from "@/content/types";
import { DemoBlock } from "@/components/demos";
import { shareCard } from "@/lib/share";
import { ShotSheet } from "@/components/ShotSheet";
import { shotsFor } from "@/lib/shots";
import {
  getProject,
  projects,
  projectsInCategory,
  projectPath,
  categoryById,
  categoryPath,
  STATUS_LABEL,
} from "@/lib/content";

type Params = Promise<{ category: string; slug: string }>;

export function generateStaticParams() {
  return projects.map((p) => ({ category: categoryById(p.category).slug, slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category, slug } = await params;
  const p = getProject(category, slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.line,
    openGraph: shareCard(`/${category}/${slug}`, p.hero),
  };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { category, slug } = await params;
  const p = getProject(category, slug);
  if (!p) notFound();

  const w = categoryById(p.category);
  /**
   * A project's dated entries (`p.entries`) are not shown here or anywhere
   * else: the changelog read as noise, and the Log page is gone too. The data
   * stays as a record, and the sitemap reads its newest date.
   */
  /** A product's case studies, when it names them; they are left out of the sibling rows so nothing shows twice. */
  const related = (p.related ?? []).map((s) => projects.find((x) => x.slug === s)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const siblingProjects = projectsInCategory(w).filter((s) => s.slug !== p.slug && !related.includes(s)).slice(0, 4);
  /** TEMPORARY, development only: every screenshot in the library for this game. Always empty on the live site. */
  const shots = shotsFor(p.slug);

  /** The screenshot strip: the hero first, then the gallery. */
  const slides: { src: string; caption?: string }[] = [
    ...(p.hero ? [{ src: p.hero, caption: "Artwork" }] : []),
    ...(p.gallery ?? []).map((src, i) => ({ src, caption: `Screen ${i + 2}` })),
  ];
  /** A project that started and ended in the same year shows that one year. */
  const years = p.started && p.ended ? (p.started === p.ended ? `${p.started}` : `${p.started}–${p.ended}`) : p.started ? `${p.started}–` : null;

  /**
   * A body with figures or clips is a story: it tells its story inline and
   * skips the screenshot strip. When it opens on a figure, that figure leads
   * the page; when it opens on clips, they lead as a row.
   */
  const body = p.body ?? [];
  const inline = body.some((b) => isFigure(b) || isVideo(b) || isDemo(b));
  const first = body[0];
  const lead = inline && first && isFigure(first) ? first : null;
  const leadDemo = inline && first && isDemo(first) ? first : null;
  const leadVids: Video[] = [];
  if (inline && !lead && !leadDemo) for (const b of body) { if (isVideo(b)) leadVids.push(b); else break; }
  const blocks = lead || leadDemo ? body.slice(1) : body.slice(leadVids.length);
  const figures = body.filter(isFigure);
  /** A product that names its case studies shows them between its opening text and its tour, so the body splits at its first heading. */
  const cut = related.length > 0 ? blocks.findIndex(isHeading) : -1;
  const opening = cut > 0 ? blocks.slice(0, cut) : blocks;
  const tour = cut > 0 ? blocks.slice(cut) : [];

  const facts: { k: string; v: React.ReactNode }[] = [
    { k: "Status", v: STATUS_LABEL[p.status] },
    ...(p.version ? [{ k: "Version", v: p.version }] : []),
    ...(years ? [{ k: "Years", v: years }] : []),
    { k: "Category", v: <a href={categoryPath(w)}>{w.name}</a> },
    ...(p.facts ?? []).map((f) => ({ k: f.label, v: f.value })),
  ];

  return (
    <>
      <Masthead where={{ section: { label: w.label ?? w.name, href: categoryPath(w) }, title: p.name }} />
      <main className="home h-top">
        <nav className="h-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><i>/</i><a href={categoryPath(w)}>{w.label ?? w.name}</a><i>/</i><span>{p.name}</span></nav>
        <div className="h-pk"><span>{p.kind}</span>{years && <><i>·</i><span>{years}</span></>}{p.version && <><i>·</i><span>{p.version}</span></>}</div>
        <h1 className="h-page-h1">{p.name}</h1>
        <p className="h-intro">{p.blurb ?? p.line}</p>
        {(p.cta || (p.links && p.links.length > 0)) && (
          <div className="h-btns">
            {p.cta && (p.cta.href ? <A className="h-pri" href={p.cta.href}>{p.cta.label}</A> : <span>{p.cta.label}</span>)}
            {p.links?.filter((l) => l.href !== p.cta?.href).map((l) => <A key={l.href} href={l.href}>{l.label}</A>)}
          </div>
        )}

        <Gallery figures={figures}>
          <div className="h-plate">
            {lead ? (
              <Fig f={lead} lead />
            ) : leadDemo ? (
              <DemoBlock d={leadDemo} lead />
            ) : leadVids.length > 0 ? (
              <Vids vids={leadVids} />
            ) : p.hero ? (
              <button type="button" className={`h-th${p.square ? " h-sq" : ""}`} aria-label={`Preview ${p.name}`} data-preview={p.hero} data-name={p.name} data-sub={`${w.name} · ${p.line}`} data-href={projectPath(p)}>
                <img src={p.hero} alt="" />
              </button>
            ) : null}
          </div>

          {opening.length > 0 && (
            <section className="h-sec">
              <div className="h-sh"><h2>{p.category === "games" ? "About this game" : "About"}</h2></div>
              <div className="h-body"><Story blocks={opening} /></div>
            </section>
          )}
          {cut > 0 && (
            <section className="h-sec">
              <div className="h-sh"><h2>Case studies</h2><span className="h-cnt"><span>{related.length}</span></span></div>
              <Rows list={related} cat={w} />
            </section>
          )}
          {tour.length > 0 && (
            <section className="h-sec">
              <div className="h-body"><Story blocks={tour} /></div>
            </section>
          )}
        </Gallery>
        <MediaPicks />

        <dl className="h-facts">
          {facts.map((f) => <span key={f.k} className="contents"><dt>{f.k}</dt><dd>{f.v}</dd></span>)}
        </dl>

        {slides.length > 1 && !inline && (
          <section className="h-sec">
            <div className="h-sh"><h2>Screens</h2><span className="h-cnt"><span>{slides.length}</span></span></div>
            <div className="h-rows">
              {slides.map((sl) => (
                <div key={sl.src} className="h-row">
                  <button type="button" className="h-th" aria-label={`Preview ${sl.caption ?? p.name}`} data-preview={sl.src} data-name={p.name} data-sub={`${w.name} · ${sl.caption ?? ""}`} data-href={projectPath(p)}>
                    <img src={sl.src} alt="" loading="lazy" />
                  </button>
                  <span className="h-tx"><span>{sl.caption ?? ""}</span></span>
                </div>
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && cut <= 0 && (
          <section className="h-sec">
            <div className="h-sh"><h2>Case studies</h2><span className="h-cnt"><span>{related.length}</span></span></div>
            <CompactRows list={related} cat={w} />
          </section>
        )}

        {siblingProjects.length > 0 && (
          <section className="h-sec">
            <div className="h-sh"><h2>More in {w.name}</h2><span className="h-cnt"><a href={categoryPath(w)}>All of {w.name} →</a></span></div>
            <CompactRows list={siblingProjects} cat={w} />
          </section>
        )}
        <ShotSheet shots={shots} name={p.name} href={projectPath(p)} />
      </main>
      <Footer />
      <Preview />
    </>
  );
}
