import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Nav from '../components/Nav.jsx';
import { DESTINATIONS, PROJECTS, formatBua, formatEgp, projectPath } from '../data/projects.js';
import { PROJECT_GEO } from '../data/projectGeo.js';

// Mapbox is heavy: only load it on the pages that show the map
const ProjectMap = lazy(() => import('../components/map/ProjectMap.jsx'));

// A light card floating over the dark map, three levels deep:
//   all communities  ->  a project's phases  ->  a phase's unit types.
// Figures come from the project's master plan in src/data/projects.js (and its *MasterPlan.js file):
//   phase: { startingPrice, bua }     unit: { startingPrice, bua, area }
// Anything missing shows "On request" / "—"; nothing is invented. Add the real numbers to those
// objects and they appear here.
const NO_PRICE = 'On request';
const NO_AREA = '—';
const pad = (n) => String(n).padStart(2, '0');

function Arrow() {
  return (
    <span aria-hidden="true" className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-white text-[13px] text-black transition-transform duration-300 group-hover:translate-x-0.5">
      &rarr;
    </span>
  );
}

// a labelled figure; empty values read as muted placeholders
function Fact({ label, value, empty }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{label}</dt>
      <dd className={`mt-1 truncate text-[15px] ${empty ? 'text-muted' : 'font-medium'}`}>{value}</dd>
    </div>
  );
}
const price = (v) => ({ value: v || NO_PRICE, empty: !v });
const area = (v) => ({ value: v || NO_AREA, empty: !v });

// level 1: every community, grouped by destination
function AllCommunities({ zoomed, onPin, onProject }) {
  // zoomed all the way out: only the destinations (the named zones on the map); projects appear once one is opened
  if (!zoomed) {
    return (
      <div className="pb-2">
        <p className="px-1 text-[13px] leading-[1.6] text-muted">Pick a destination on the map or from the list to see its communities.</p>
        <ul className="mt-5 flex flex-col gap-2">
          {DESTINATIONS.map((d) => {
            const count = PROJECTS.filter((p) => p.destination === d.id).length;
            return (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => onPin(d.id)}
                  className="group flex w-full items-center gap-3.5 rounded-2xl border border-glass p-4 text-left transition-all duration-300 hover:border-champagne/30 hover:shadow-[0_10px_30px_-18px_rgba(0,0,0,0.35)]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[17px] font-medium">{d.name}</span>
                    <span className="mt-0.5 block truncate text-[10px] uppercase tracking-[0.16em] text-muted">{d.region}</span>
                  </span>
                  <span className="text-[11px] tabular-nums text-muted">{pad(count)}</span>
                  <Arrow />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
  return (
    <div className="pb-2">
      <p className="px-1 text-[13px] leading-[1.6] text-muted">Pick a community to see its master plan, phases and unit types.</p>
      {DESTINATIONS.filter((d) => d.id === zoomed).map((d) => {
        const list = PROJECTS.filter((p) => p.destination === d.id);
        if (!list.length) return null;
        return (
          <section key={d.id} className="mt-5">
            <button
              type="button"
              onClick={() => onPin(d.id)}
              className={`mb-2 flex w-full items-center gap-3 px-1 text-left text-[10px] font-semibold uppercase tracking-[0.24em] transition-colors hover:text-white ${zoomed === d.id ? 'text-white' : 'text-muted'}`}
            >
              {d.name}
              <span className="h-px flex-1 bg-glass" aria-hidden="true" />
              <span className="tabular-nums">{pad(list.length)}</span>
            </button>
            <ul className="flex flex-col gap-2">
              {list.map((p) => (
                <li key={p.key}>
                  <button
                    type="button"
                    onClick={() => onProject(p.key)}
                    className="group flex w-full items-center gap-3.5 rounded-2xl border border-glass p-2.5 pr-3 text-left transition-all duration-300 hover:border-champagne/30 hover:shadow-[0_10px_30px_-18px_rgba(0,0,0,0.35)]"
                  >
                    <span className="h-14 w-14 flex-none rounded-xl bg-cover bg-center" style={{ backgroundImage: `url('${p.image}')` }} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium">{p.name}</span>
                      <span className="mt-0.5 block truncate text-[10px] uppercase tracking-[0.16em] text-muted">{p.category}</span>
                      {p.startingPrice && (
                        <span className="mt-0.5 block truncate text-[11px] text-muted">From {formatEgp(p.startingPrice)} &middot; {formatBua(p.bua)}</span>
                      )}
                    </span>
                    <Arrow />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

// level 2: the project's phases, each with its starting price and BUA
function ProjectView({ project, onPhase }) {
  const phases = project.plan?.phases ?? [];
  return (
    <div>
      <div className="relative h-36 overflow-hidden rounded-2xl bg-obsidian">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${project.image}')` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/0" style={{ ['--tw-gradient-from']: 'rgba(0,0,0,0.7)' }} />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-black backdrop-blur-sm">{project.category}</span>
        <div className="absolute inset-x-4 bottom-3 text-[#f5f4f0]">
          <div className="text-[10px] uppercase tracking-[0.2em] opacity-80">{project.location}</div>
          <h2 className="text-[22px] font-light leading-tight tracking-tight">{project.name}</h2>
        </div>
      </div>
      <p className="mt-3.5 text-[13px] leading-[1.65] text-muted">{project.tagline}</p>

      {phases.length > 0 ? (
        <>
          <div className="mb-2.5 mt-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
            Phases <span className="h-px flex-1 bg-glass" aria-hidden="true" /> <span className="tabular-nums">{pad(phases.length)}</span>
          </div>
          <ul className="flex flex-col gap-2.5">
            {phases.map((ph, i) => {
              const sp = price(ph.startingPrice);
              const bu = area(ph.bua);
              return (
                <li key={ph.id}>
                  <button
                    type="button"
                    onClick={() => onPhase(ph.id)}
                    className="group block w-full rounded-2xl border border-glass p-4 text-left transition-all duration-300 hover:border-champagne/30 hover:shadow-[0_10px_30px_-18px_rgba(0,0,0,0.35)]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-champagne/[0.06] text-[11px] font-medium tabular-nums">{pad(i + 1)}</span>
                      <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{ph.title}</span>
                      <Arrow />
                    </span>
                    <dl className="mt-3.5 grid grid-cols-2 gap-3 border-t border-glass pt-3.5">
                      <Fact label="Starting price" {...sp} />
                      <Fact label="BUA" {...bu} />
                    </dl>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="mt-5 rounded-2xl bg-champagne/[0.04] p-4 text-[13px] leading-[1.6] text-muted">The master plan and phases for this community are coming soon.</p>
      )}

      <Link to={projectPath(project.key)} className="group mt-5 flex items-center justify-center gap-3 rounded-full bg-white px-6 py-3.5 text-[12px] font-medium tracking-[0.08em] text-black transition-opacity duration-300 hover:opacity-85">
        Open project page
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
      </Link>
    </div>
  );
}

// level 3: the phase's unit types, each with its starting price and BUA
function PhaseView({ project, phase }) {
  const units = phase.units ?? [];
  const sp = price(phase.startingPrice);
  const bu = area(phase.bua);
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">{phase.status ?? phase.label}</div>
      <h2 className="mt-1.5 text-[24px] font-light leading-[1.15] tracking-tight">{phase.title}</h2>

      <dl className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-champagne/[0.04] p-4">
          <Fact label="Starting price" {...sp} />
        </div>
        <div className="rounded-2xl bg-champagne/[0.04] p-4">
          <Fact label="BUA" {...bu} />
        </div>
      </dl>

      {units.length > 0 ? (
        <>
          <div className="mb-2.5 mt-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
            Unit types <span className="h-px flex-1 bg-glass" aria-hidden="true" /> <span className="tabular-nums">{pad(units.length)}</span>
          </div>
          <ul className="flex flex-col gap-2.5">
            {units.map((u) => {
              const usp = price(u.startingPrice);
              const ubu = area(u.bua || u.area);
              return (
                <li key={u.name} className="rounded-2xl border border-glass p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[15px] font-medium">{u.name}</span>
                    {u.beds && <span className="flex-none rounded-full bg-champagne/[0.06] px-2.5 py-0.5 text-[10px] font-medium">{u.beds}</span>}
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-glass pt-3">
                    <Fact label="Starting price" {...usp} />
                    <Fact label="BUA" {...ubu} />
                  </dl>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <div className="mt-5">
          <p className="text-[13px] leading-[1.65] text-muted">{phase.body}</p>
          {phase.highlights?.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {phase.highlights.map((h) => (
                <li key={h} className="rounded-full border border-glass px-3 py-1.5 text-[11px] text-muted">{h}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {project.plan?.note && <p className="mt-5 text-[11px] leading-[1.6] text-muted">{project.plan.note}</p>}
    </div>
  );
}

export default function MapPage() {
  const [zoomed, setZoomed] = useState(null); // destination id, or null for all of Egypt
  const [focus, setFocus] = useState(null); // project whose master plan the map shows
  const [selected, setSelected] = useState(null); // project the card is about
  const [phaseId, setPhaseId] = useState(null); // phase the card is about
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 768px)').matches);

  useEffect(() => {
    document.title = 'Project Map | G Developments';
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // keep the map's centre clear of the card (right on desktop, bottom on phones)
  const inset = useMemo(() => (wide ? { right: 420, bottom: 0 } : { right: 0, bottom: 300 }), [wide]);

  const project = selected && PROJECTS.find((p) => p.key === selected);
  const phase = project?.plan?.phases?.find((ph) => ph.id === phaseId);
  const phaseIndex = phase ? project.plan.phases.indexOf(phase) : -1;

  // a destination pin / name zooms in on its projects; again to zoom back out
  const selectPin = (id) => {
    setFocus(null);
    setSelected(null);
    setPhaseId(null);
    setZoomed(id === zoomed ? null : id);
  };
  // a project zooms onto its site and opens its card; again to close
  const selectProject = (key) => {
    if (selected === key) {
      closeProject();
      return;
    }
    setZoomed(PROJECTS.find((p) => p.key === key).destination);
    setFocus(PROJECT_GEO[key] ? key : null);
    setSelected(key);
    setPhaseId(null);
  };
  const closeProject = () => {
    setFocus(null);
    setSelected(null);
    setPhaseId(null);
  };
  // a phase on the map opens its card; clicking it again goes back to the project's phases
  const selectPhase = (id) => setPhaseId((cur) => (cur === id ? null : id));
  const back = () => (selected ? closeProject() : setZoomed(null));
  const backLabel = selected ? DESTINATIONS.find((d) => d.id === zoomed)?.name : 'All of Egypt';

  const level = phase ? `phase-${phase.id}` : project ? `project-${project.key}` : 'all';

  // breadcrumb: where you are, and a way back to each level
  const crumbs = [
    { label: 'Communities', onClick: project ? closeProject : zoomed ? () => setZoomed(null) : null },
    ...(project ? [{ label: project.name, onClick: phase ? () => setPhaseId(null) : null }] : []),
    ...(phase ? [{ label: `Phase ${pad(phaseIndex + 1)}`, onClick: null }] : []),
  ];

  return (
    <div className="flex h-[100svh] min-h-[560px] flex-col bg-black text-white">
      <Nav active="Communities" />

      <div className="theme-dark relative mt-[72px] min-h-0 flex-1 overflow-hidden bg-black xl:mt-[86px]">
        <div className="absolute inset-0">
          <Suspense fallback={<div className="grid h-full place-items-center text-[11px] uppercase tracking-[0.3em] text-muted">Loading map</div>}>
            <ProjectMap zoomed={zoomed} focus={focus} phase={phaseId} cooperative={false} inset={inset} onSelectDestination={selectPin} onSelectProject={selectProject} onSelectPhase={selectPhase} />
          </Suspense>
        </div>

        {zoomed && (
          <button
            type="button"
            onClick={back}
            className="animate-fade-in absolute left-3 top-3 z-20 inline-flex items-center gap-3 rounded-full border border-glass-strong bg-black/70 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] backdrop-blur transition-colors hover:border-champagne md:left-6 md:top-6"
          >
            <span aria-hidden="true">&larr;</span> {backLabel}
          </button>
        )}

        {/* the card: light, rounded, floats on the right (bottom on phones) */}
        <aside
          aria-label="Communities"
          className="theme-light absolute inset-x-3 bottom-3 z-20 flex max-h-[52%] flex-col overflow-hidden rounded-[24px] bg-black shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] ring-1 ring-black/5 md:inset-x-auto md:bottom-auto md:right-6 md:top-6 md:max-h-[calc(100%-3rem)] md:w-[388px]"
        >
          {/* header: title + breadcrumb */}
          <header className="flex-none px-5 pb-3 pt-5">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.2em]">
              {crumbs.map((c, i) => (
                <span key={c.label} className="inline-flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true" className="text-muted">/</span>}
                  {c.onClick ? (
                    <button type="button" onClick={c.onClick} className="text-muted transition-colors hover:text-white">{c.label}</button>
                  ) : (
                    <span aria-current="page">{c.label}</span>
                  )}
                </span>
              ))}
            </nav>
            {!project && (
              <h1 className="mt-3 text-[26px] font-light leading-none tracking-tight">
                {zoomed ? DESTINATIONS.find((d) => d.id === zoomed)?.name : (<>{pad(DESTINATIONS.length)} <span className="text-muted">destinations</span></>)}
              </h1>
            )}
          </header>

          {/* body: scrolls inside the card */}
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-5">
            <div key={level} className="animate-fade-in">
              {phase ? (
                <PhaseView project={project} phase={phase} />
              ) : project ? (
                <ProjectView project={project} onPhase={setPhaseId} />
              ) : (
                <AllCommunities zoomed={zoomed} onPin={selectPin} onProject={selectProject} />
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
