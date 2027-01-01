import { Fragment } from "react";
import { home, type SectionLayout } from "@/content/home";
import { isDemo } from "@/content/types";
import { categoryById, categoryPath, groupedInCategory, projectBySlug, projectPath, projectsInCategory, type Category, type Project } from "@/lib/content";
import { LayoutSwitch } from "./LayoutSwitch";
import { DEV_TOOLS } from "@/lib/dev";

function initials(p: Project) {
  return (p.mark ?? p.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)).toUpperCase();
}
function years(p: Project) {
  if (!p.started) return "";
  if (p.ended === p.started) return String(p.started);
  return p.ended ? `${p.started}–${String(p.ended).slice(2)}` : `${p.started}–`;
}

/** A thumbnail that opens the large preview, or a typographic tile when there is no image. */
function Thumb({ p, cat, cls = "h-th" }: { p: Project; cat: Category; cls?: string }) {
  if (!p.hero) return <div className={`${cls} h-t`}>{initials(p)}</div>;
  return (
    <button type="button" className={cls} aria-label={`Preview ${p.name}`} data-preview={p.hero} data-name={p.name} data-sub={`${cat.name} · ${p.line}`} data-href={projectPath(p)}>
      <img src={p.hero} alt="" loading="lazy" />
    </button>
  );
}
function Tx({ p }: { p: Project }) {
  return (
    <a className="h-tx" href={projectPath(p)}>
      <b>{p.name}{hasDemo(p) && <em className="h-try">Try it</em>}</b>
      <span>{p.line}</span>
    </a>
  );
}
/** A project whose page has a working piece on it. */
function hasDemo(p: Project) {
  return (p.body ?? []).some(isDemo);
}
/** A text link that previews on hover and opens the preview on click when the project has an image. */
function PLink({ p, cat, children }: { p: Project; cat: Category; children: React.ReactNode }) {
  if (!p.hero) return <a href={projectPath(p)}>{children}</a>;
  return (
    <a href={projectPath(p)} data-preview={p.hero} data-name={p.name} data-sub={`${cat.name} · ${p.line}`} data-href={projectPath(p)} data-hover="">
      {children}
    </a>
  );
}

export function Rows({ list, cat, big = false }: { list: Project[]; cat: Category; big?: boolean }) {
  return (
    <div className="h-rows">
      {list.map((p) => (
        <div key={p.slug} className={`h-row${big ? " h-big" : ""}`}>
          <Thumb p={p} cat={cat} />
          <Tx p={p} />
        </div>
      ))}
    </div>
  );
}

/**
 * A category's list, grouped: each piece of work, the projects it names as
 * related indented under it, then the notes under a small label. `part` draws
 * one half only; `skip` leaves out a project that is already shown above.
 */
export function GroupedRows({ cat, big = false, part = "all", skip }: { cat: Category; big?: boolean; part?: "all" | "work" | "notes"; skip?: string }) {
  const g = groupedInCategory(cat);
  const row = (p: Project, cls = "") => (
    <div key={p.slug} className={`h-row${cls}`}>
      <Thumb p={p} cat={cat} />
      <Tx p={p} />
    </div>
  );
  return (
    <div className="h-rows">
      {part !== "notes" && g.work.map(({ project, kids }) => (
        <Fragment key={project.slug}>
          {project.slug !== skip && row(project, big ? " h-big" : "")}
          {kids.filter((k) => k.slug !== skip).map((k) => row(k, " h-kid"))}
        </Fragment>
      ))}
      {part === "all" && g.notes.length > 0 && <div className="h-sub">Notes</div>}
      {part !== "work" && g.notes.filter((n) => n.slug !== skip).map((n) => row(n))}
    </div>
  );
}

/** Name and line in one row, previewing on hover. For "also here" lists and siblings. */
export function CompactRows({ list, cat }: { list: Project[]; cat: Category }) {
  return (
    <div className="h-rows">
      {list.map((p) => (
        <div key={p.slug} className="h-row h-cmp">
          <PLink p={p} cat={cat}><b>{p.name}</b><span>{p.line}</span></PLink>
        </div>
      ))}
    </div>
  );
}

function Layout({ layout, cat, list, start }: { layout: SectionLayout; cat: Category; list: Project[]; start: number }) {
  if (layout === "list") return <GroupedRows cat={cat} />;
  if (layout === "big") return <GroupedRows cat={cat} big />;
  if (layout === "compact")
    return (
      <div className="h-rows">
        {list.map((p) => (
          <div key={p.slug} className="h-row h-cmp">
            <PLink p={p} cat={cat}><b>{p.name}</b><span>{p.line}</span></PLink>
          </div>
        ))}
      </div>
    );
  if (layout === "index")
    return (
      <div className="h-ix">
        {list.map((p, i) => (
          <PLink key={p.slug} p={p} cat={cat}>
            <span className="h-no">{String(start + i + 1).padStart(2, "0")}</span>
            <span className="h-nm2"><b>{p.name}</b><span>{p.line}</span></span>
            <span className="h-yr">{years(p)}</span>
          </PLink>
        ))}
      </div>
    );
  if (layout === "lines")
    return (
      <p className="h-lines">
        {list.map((p, i) => (
          <span key={p.slug}>{i > 0 && <i>·</i>}<PLink p={p} cat={cat}>{p.name}</PLink></span>
        ))}
      </p>
    );
  // lead: the chosen piece at full width, then the rest as rows
  const leadCfg = home.leads[cat.id];
  const lead = (leadCfg && projectBySlug(leadCfg.project)) || list.find((p) => p.hero) || list[0];
  const img = lead.hero ?? cat.hero;
  return (
    <div>
      <div className="h-lead">
        {img ? (
          <button type="button" className="h-th" aria-label={`Preview ${lead.name}`} data-preview={img} data-name={lead.name} data-sub={`${cat.name} · ${lead.line}`} data-href={projectPath(lead)}>
            <img src={img} alt="" loading="lazy" />
          </button>
        ) : (
          <div className="h-th h-t">{initials(lead)}</div>
        )}
        <div className="h-lc">
          <b><a href={projectPath(lead)}>{lead.name}</a></b>
          {leadCfg && <span className="h-k">{leadCfg.label}</span>}
          <span>{lead.line}</span>
        </div>
      </div>
      <GroupedRows cat={cat} skip={lead.slug} />
    </div>
  );
}

/**
 * One practice on the home page. In development every layout is rendered and
 * `data-layout` shows one, so the temporary layout buttons can flip between
 * them. The live site renders only the layout named in `content/home.ts`.
 */
export function Sections() {
  let start = 0;
  const ALL: SectionLayout[] = ["list", "lead", "big", "compact", "index", "lines"];
  return (
    <>
      {home.sections.map((s) => {
        const cat = categoryById(s.category);
        const list = projectsInCategory(cat);
        const first = start; start += list.length;
        return (
          <section key={cat.id} className="h-sec" id={cat.id} data-layout={s.layout}>
            <div className="h-sh">
              <h2>{cat.name}</h2>
              <span className="h-cnt">
                {DEV_TOOLS && <LayoutSwitch id={cat.id} initial={s.layout} />}
                <span>{list.length} · </span>
                <a href={categoryPath(cat)}>{s.more} →</a>
              </span>
            </div>
            {(DEV_TOOLS ? ALL : [s.layout]).map((l) => (
              <div key={l} className="h-lay" data-for={l}>
                <Layout layout={l} cat={cat} list={list} start={first} />
              </div>
            ))}
          </section>
        );
      })}
    </>
  );
}
