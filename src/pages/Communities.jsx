import { Link, useSearchParams } from 'react-router-dom';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import ContactCta from '../components/ContactCta.jsx';
import { DESTINATIONS, PROJECTS, formatEgp, projectPath } from '../data/projects.js';
import { TYPES, filterProjects } from '../data/finder.js';

const TABS = [{ id: 'all', name: 'All Communities' }, ...DESTINATIONS];
const pad = (n) => String(n).padStart(2, '0');

function CommunityCard({ project, index, wide }) {
  return (
    <Link
      to={projectPath(project.key)}
      className={`theme-dark group relative block overflow-hidden animate-fade-up ${wide ? 'md:col-span-2 h-[440px] md:h-[560px]' : 'h-[440px] md:h-[560px]'}`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
        style={{ backgroundImage: `url('${project.image}')` }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.5)_0%,rgba(0,0,0,0)_30%,rgba(0,0,0,0.2)_55%,rgba(0,0,0,0.9)_100%)]" />

      <div className="relative h-full flex flex-col justify-between p-7 md:p-10">
        <div className="flex items-start justify-between">
          <span className="text-[11px] font-semibold tracking-[0.32em] uppercase text-champagne/80">{project.location}</span>
          <span className="text-[13px] font-extralight tracking-[0.2em] text-champagne/70 tabular-nums">{pad(index + 1)}</span>
        </div>
        <div>
          <div className="w-10 h-px bg-champagne/60 mb-6 transition-all duration-700 group-hover:w-20" />
          <h2 className="font-extralight uppercase text-[30px] md:text-[42px] leading-[1.05] tracking-[0.05em] text-champagne">{project.name}</h2>
          <p className="mt-4 text-sm font-light text-white/70 max-w-[420px] leading-[1.6]">{project.tagline}</p>
          {project.startingPrice && (
            <p className="mt-5 text-[11px] tracking-[0.2em] uppercase text-white/60">
              Starting from <span className="text-champagne">{formatEgp(project.startingPrice)}</span>
            </p>
          )}
          <div className="mt-6 flex items-center justify-between">
            <span className="text-[11px] tracking-[0.24em] uppercase text-muted">{project.category}</span>
            <span className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] uppercase text-champagne">
              Explore
              <span className="w-9 h-9 rounded-full border border-champagne/50 flex items-center justify-center transition-colors duration-500 group-hover:bg-champagne group-hover:text-black">
                &rarr;
              </span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// quiet "×" chip for an active property-type / lifestyle filter
function FilterChip({ children, onRemove }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="group inline-flex items-center gap-2.5 border-b border-glass-strong pb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:border-champagne"
    >
      {children}
      <span aria-hidden="true" className="text-muted transition-colors group-hover:text-white">&times;</span>
    </button>
  );
}

export default function Communities() {
  // filters live in the URL (?location=&type=&lifestyle=) so the home search can link here
  const [params, setParams] = useSearchParams();
  const filter = params.get('location') || 'all';
  const type = params.get('type') || '';
  const lifestyle = params.get('lifestyle') || '';

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'all') next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const clearAll = () => setParams({}, { replace: true });

  const visible = filterProjects({ location: filter === 'all' ? '' : filter, type, lifestyle });
  const typeLabel = TYPES.find((t) => t.value === type)?.label;
  const hasExtra = Boolean(typeLabel || lifestyle);

  return (
    <div className="min-h-screen bg-black text-white">
      <Nav active="Communities" />

      <section className="px-5 md:px-16 pt-36 md:pt-[220px] pb-16 md:pb-20 bg-[radial-gradient(90%_70%_at_85%_0%,rgba(10,10,10,0.05)_0%,rgba(10,10,10,0)_55%)]">
        <div className="hero-rise flex items-center gap-4 mb-6">
          <span className="w-10 h-px bg-champagne/60" />
          <span className="text-xs font-semibold tracking-[0.28em] uppercase text-muted">Our Communities</span>
        </div>
        <h1 className="hero-rise [animation-delay:150ms] text-[36px] md:text-[72px] font-extralight uppercase tracking-[0.02em] leading-[1.05] max-w-[1000px]">
          Find the community <span className="text-champagne/55">that fits your plans</span>
        </h1>
        <p className="hero-rise [animation-delay:300ms] mt-8 text-[15px] md:text-[17px] text-muted font-light max-w-[520px] leading-[1.8]">
          Explore our communities and find the project that best matches your preferred location, property type and lifestyle needs. Each project page brings together key information to help you take the next step with confidence.
        </p>
      </section>

      <div className="px-5 md:px-16 flex gap-6 md:gap-10 border-b border-glass mb-10 md:mb-16 overflow-x-auto no-scrollbar">
        {TABS.map((t) => {
          const count = filterProjects({ location: t.id === 'all' ? '' : t.id, type, lifestyle }).length;
          return (
            <button
              key={t.id}
              onClick={() => setParam('location', t.id)}
              className={`flex-none pb-4 md:pb-[18px] -mb-px text-xs font-semibold tracking-[0.16em] uppercase border-b transition-colors ${
                filter === t.id ? 'text-champagne border-champagne' : 'text-muted border-transparent hover:text-white'
              }`}
            >
              {t.name} <span className="ml-1.5 text-white/30 tabular-nums">{pad(count)}</span>
            </button>
          );
        })}
      </div>

      {hasExtra && (
        <div className="px-5 md:px-16 -mt-4 md:-mt-8 mb-10 md:mb-14 flex flex-wrap items-center gap-x-8 gap-y-4">
          <span className="text-[11px] tracking-[0.24em] uppercase text-muted">Showing</span>
          {typeLabel && <FilterChip onRemove={() => setParam('type', '')}>{typeLabel}</FilterChip>}
          {lifestyle && <FilterChip onRemove={() => setParam('lifestyle', '')}>{lifestyle}</FilterChip>}
          <button type="button" onClick={clearAll} className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted transition-colors hover:text-white">
            Clear all
          </button>
        </div>
      )}

      {visible.length > 0 ? (
        <div key={`${filter}|${type}|${lifestyle}`} className="px-5 md:px-16 pb-20 md:pb-[160px] grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8">
          {visible.map((p, i) => (
            // first card of every group of three spans the full width for an editorial rhythm
            <CommunityCard key={p.key} project={p} index={i} wide={i % 3 === 0} />
          ))}
        </div>
      ) : (
        <div className="animate-fade-in px-5 md:px-16 pb-24 md:pb-[160px] text-center">
          <p className="text-[24px] md:text-[32px] font-light tracking-tight">No community matches that combination yet.</p>
          <p className="mt-3 text-sm text-muted">Try removing a filter, or tell us what you have in mind and our team will suggest the closest fit.</p>
          <div className="mt-8 flex items-center justify-center gap-8 text-[11px] font-semibold uppercase tracking-[0.2em]">
            <button type="button" onClick={clearAll} className="border-b border-glass-strong pb-1 text-muted transition-colors hover:text-white">Clear filters</button>
            <Link to="/contact#enquire" className="border-b border-champagne/60 pb-1">Talk to us</Link>
          </div>
        </div>
      )}

      <ContactCta />
      <Footer />
    </div>
  );
}
