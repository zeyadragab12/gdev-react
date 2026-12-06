import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LOCATIONS, filterProjects } from '../data/finder.js';
import { formatBua, formatEgp, projectPath } from '../data/projects.js';
import { COMMUNITY_PATH, CONTACT_PATH, MAP_PATH } from '../data/siteMap.js';

// One slim search pill that floats over the bottom edge of the hero. Tapping Location or Projects
// opens a tidy numbered list that floats over the page right underneath it (above everything else). The Projects list follows the chosen Location.
// Cards for the matching communities stay folded away until a filter is used, then unfold too.

function Chevron({ open }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-4 w-4 flex-none text-muted transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

// A segment of the pill: tiny label over the value. It only toggles; the list lives under the pill.
function Segment({ id, label, value, options, open, onToggle }) {
  const current = options.find((o) => o.value === value);
  return (
    <button
      type="button"
      id={`finder-${id}`}
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls="finder-list"
      onClick={(e) => onToggle(e.currentTarget)}
      className={`flex min-w-0 flex-1 items-center justify-between gap-3 rounded-full px-6 py-3 text-left transition-colors duration-500 focus-visible:outline-none md:px-7 ${
        open ? 'bg-champagne/[0.05]' : 'hover:bg-champagne/[0.04]'
      }`}
    >
      <span className="min-w-0">
        <span className="block whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">{label}</span>
        <span className={`mt-0.5 block truncate text-[15px] ${current ? 'font-medium text-white' : 'text-white/55'}`}>{current ? current.label : 'Any'}</span>
      </span>
      <Chevron open={open} />
    </button>
  );
}

const Divider = () => <span className="hidden h-8 w-px flex-none bg-glass md:block" aria-hidden="true" />;

const pad = (n) => String(n).padStart(2, '0');

function ResultCard({ project, index }) {
  return (
    <Link to={projectPath(project.key)} className="group block animate-fade-up" style={{ animationDelay: `${index * 90}ms` }}>
      <div className="relative aspect-[5/6] overflow-hidden bg-obsidian">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
          style={{ backgroundImage: `url('${project.image}')` }}
        />
        <span className="absolute left-3 top-3 bg-black/90 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
          {project.location}
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-black text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100"
        >
          &rarr;
        </span>
      </div>
      <div className="pt-3.5">
        <h3 className="text-[16px] font-light tracking-tight md:text-[18px]">{project.name}</h3>
        <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted">{project.category}</p>
        {project.startingPrice && (
          <p className="mt-1 text-[11px] text-muted">From {formatEgp(project.startingPrice)} &middot; {formatBua(project.bua)}</p>
        )}
      </div>
    </Link>
  );
}

export default function HomeFinder() {
  const rootRef = useRef(null);
  const wrapRef = useRef(null);
  const panelRef = useRef(null);
  const resultsRef = useRef(null);
  const [location, setLocation] = useState('');
  const [project, setProject] = useState('');
  const [searched, setSearched] = useState(false); // "Search" with nothing chosen shows everything
  const [show, setShow] = useState(false); // results unfolded?
  const [revealId, setRevealId] = useState(0); // bumps on every reveal so the cards animate in again
  const [openKey, setOpenKey] = useState(null); // 'location' | 'project' | null
  const [shownKey, setShownKey] = useState('location'); // kept while the list folds away
  const [pos, setPos] = useState({ left: 0, width: 300 }); // list sits right under the field it belongs to

  // projects offered depend on the chosen location
  const projectOptions = useMemo(
    () => filterProjects({ location }).map((p) => ({ value: p.key, label: p.name })),
    [location],
  );
  // drop a picked project that the new location no longer contains
  useEffect(() => {
    if (project && !projectOptions.some((o) => o.value === project)) setProject('');
  }, [projectOptions, project]);

  const results = useMemo(
    () => filterProjects({ location }).filter((p) => !project || p.key === project),
    [location, project],
  );

  const FIELDS = {
    location: { label: 'Location', value: location, options: LOCATIONS, set: setLocation },
    project: { label: 'Projects', value: project, options: projectOptions, set: setProject },
  };
  const shown = FIELDS[shownKey];
  const listOpen = openKey !== null;

  // if the opened list runs below the screen, glide the page up just enough to show all of it
  // (never so far that the pill itself slides under the top bar)
  const revealList = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      const panel = panelRef.current;
      const pill = wrapRef.current;
      if (!panel || !pill) return;
      const need = panel.getBoundingClientRect().bottom - (window.innerHeight - 24);
      const room = pill.getBoundingClientRect().top - 96;
      const delta = Math.min(need, room);
      if (delta > 8) window.scrollBy({ top: delta, behavior: reduce ? 'auto' : 'smooth' });
    }, 90);
  };

  const toggle = (key, el) => {
    if (openKey === key) {
      setOpenKey(null);
      return;
    }
    const mobile = window.innerWidth < 768; // stacked pill: the list spans the full width
    setPos(mobile ? { left: 0, width: wrapRef.current.offsetWidth } : { left: el.offsetLeft, width: Math.max(el.offsetWidth, 280) });
    setShownKey(key);
    setOpenKey(key);
    revealList();
  };
  // glide the page to the results anchor (just under the pill) and resolve once the glide is over
  const glideToResults = () =>
    new Promise((resolve) => {
      const el = resultsRef.current;
      if (!el) return resolve();
      const target = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 170);
      if (Math.abs(target - window.scrollY) < 8) return resolve();
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        window.removeEventListener('scrollend', finish);
        resolve();
      };
      window.addEventListener('scrollend', finish);
      window.scrollTo({ top: target, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      setTimeout(finish, 1200); // browsers without "scrollend"
    });

  // scroll first, and only once we have arrived let the results appear
  const showResults = async () => {
    await glideToResults();
    setTimeout(() => {
      setRevealId((n) => n + 1);
      setShow(true);
    }, 140);
  };

  const pick = (value) => {
    shown.set(value);
    setOpenKey(null);
    const other = shownKey === 'location' ? project : location;
    if (value || other || searched) {
      if (show) glideToResults();
      else showResults();
    } else {
      setShow(false);
    }
  };

  // close the list on outside click or Escape
  useEffect(() => {
    if (!listOpen) return undefined;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpenKey(null);
    };
    const onKey = (e) => e.key === 'Escape' && setOpenKey(null);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [listOpen]);

  // the cards stay folded away until the visitor touches a filter (or presses Search)
  const reset = () => {
    setLocation('');
    setProject('');
    setSearched(false);
    setShow(false);
  };

  const search = (e) => {
    e.preventDefault();
    setOpenKey(null);
    setSearched(true);
    if (show) glideToResults();
    else showResults();
  };

  return (
    <section id="find-your-home" ref={rootRef} className="relative z-30 px-5 pb-6 md:px-16 md:-mt-10 md:pb-0">
      <div ref={wrapRef} className="relative mx-auto -mt-16 max-w-[760px] md:mt-0">
      <form
        onSubmit={search}
        aria-label="Find your home"
        className="animate-fade-up flex flex-col gap-1 rounded-[28px] border border-glass bg-black p-2 shadow-[0_18px_44px_-22px_rgba(0,0,0,0.28)] md:mt-0 md:flex-row md:items-center md:rounded-full"
      >
        <Segment id="location" label="Location" value={location} options={LOCATIONS} open={openKey === 'location'} onToggle={(el) => toggle('location', el)} />
        <Divider />
        <Segment id="project" label="Projects" value={project} options={projectOptions} open={openKey === 'project'} onToggle={(el) => toggle('project', el)} />
        <Link
          to={MAP_PATH}
          className="flex h-14 flex-none items-center justify-center gap-2.5 rounded-full border border-glass-strong px-6 text-[13px] font-medium tracking-[0.04em] transition-colors duration-500 hover:border-champagne"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 10-13 0c0 5.4 6.5 11 6.5 11z" strokeLinejoin="round" />
            <circle cx="12" cy="10" r="2.3" />
          </svg>
          Map
        </Link>
        <button
          type="submit"
          className="flex h-14 flex-none items-center justify-center gap-2.5 rounded-full bg-white px-8 text-[13px] font-medium tracking-[0.04em] text-black transition-opacity duration-500 hover:opacity-85"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" strokeLinecap="round" />
          </svg>
          Search
        </button>
      </form>

      {/* choice list: floats over the page under the pill, above everything else */}
      <div
        ref={panelRef}
        style={{ left: pos.left, width: pos.width }}
        className={`absolute top-full z-50 mt-2.5 origin-top transition-[opacity,transform,clip-path,left,width,visibility] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          listOpen
            ? 'visible translate-y-0 opacity-100 duration-500 [clip-path:inset(-140px_-140px_-140px_-140px)]'
            : 'pointer-events-none invisible -translate-y-2 opacity-0 duration-200 [clip-path:inset(0_-140px_100%_-140px)]'
        }`}
      >
        <ol
          id="finder-list"
          role="listbox"
          aria-label={shown.label}
          className="rounded-2xl border border-glass-strong bg-black p-1.5 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.3)]"
        >
          {[{ value: '', label: 'Any' }, ...shown.options].map((o, i) => {
            const selected = o.value === shown.value;
            return (
              <li key={o.value || 'any'} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  tabIndex={listOpen ? 0 : -1}
                  onClick={() => pick(o.value)}
                  style={{ transitionDelay: listOpen ? `${90 + i * 40}ms` : '0ms' }}
                  className={`flex w-full items-center gap-4 rounded-xl px-4 py-2.5 text-left text-[14px] transition-all duration-500 hover:bg-champagne/[0.04] ${
                    listOpen ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'
                  } ${selected ? 'font-medium text-white' : 'text-muted hover:text-white'}`}
                >
                  <span className="w-5 flex-none text-[10px] tabular-nums tracking-[0.1em] text-muted">{o.value ? pad(i) : '—'}</span>
                  <span className="flex-1">{o.label}</span>
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full bg-white transition-transform duration-300 ${selected ? 'scale-100' : 'scale-0'}`} />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      </div>

      {/* results: unfold (row height + fade) once a filter is used */}
      <div ref={resultsRef} aria-hidden={!show}>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          show ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="mx-auto max-w-[1100px] pt-12 md:pt-16">
            <div className="mb-6 flex items-end justify-between gap-6 border-b border-glass pb-4 md:mb-8">
              <div className="flex items-baseline gap-3" aria-live="polite">
                <span className="text-[28px] font-extralight leading-none tabular-nums md:text-[36px]">{pad(results.length)}</span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">{results.length === 1 ? 'Community' : 'Communities'}</span>
              </div>
              <button
                type="button"
                onClick={reset}
                tabIndex={show ? 0 : -1}
                className="border-b border-transparent pb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted transition-colors hover:border-champagne/60 hover:text-white"
              >
                Clear filters
              </button>
            </div>

            {results.length > 0 ? (
              <div key={`${revealId}|${location}|${project}`} className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
                {results.map((p, i) => (
                  <ResultCard key={p.key} project={p} index={i} />
                ))}
              </div>
            ) : (
              <div className="animate-fade-in py-12 text-center">
                <p className="text-[22px] font-light tracking-tight md:text-[28px]">No community matches that combination yet.</p>
                <p className="mt-3 text-sm text-muted">Try another filter, or tell us what you have in mind.</p>
                <Link to={`${CONTACT_PATH}#enquire`} className="mt-8 inline-block border-b border-champagne/60 pb-1 text-[11px] font-semibold uppercase tracking-[0.2em]">
                  Talk to us
                </Link>
              </div>
            )}

            <div className="mt-12 flex justify-center">
              <Link to={COMMUNITY_PATH} tabIndex={show ? 0 : -1} className="group inline-flex items-center gap-3 border-b border-glass-strong pb-2 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors hover:border-champagne">
                View all communities
                <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
