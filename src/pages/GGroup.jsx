import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../components/PageShell.jsx';
import { G_GROUP, CONTACT_PATH } from '../data/siteMap.js';

const { entities, categories, flow, partner } = G_GROUP;

function chipClass(on) {
  return `inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[13px] font-medium transition-colors ${
    on ? 'bg-white text-black border-white' : 'border-glass-strong text-white hover:border-white'
  }`;
}

// Tile colours and logos per company. Logos are white-on-transparent; `dark` flips them to black for a light tile.
const BRAND = {
  'g-developments': { bg: '#000000', fg: '#ffffff', logo: 'g-development.png' },
  'g-communities': { bg: 'rgb(51, 77, 210)', fg: '#ffffff', logo: 'g-communities-logo-light.png' },
  'g-investments': { bg: '#00609c', fg: '#ffffff', logo: 'g-investments-logo-light.png' },
  builddora: { bg: '#1e3a63', fg: '#ffffff', accent: '#c9a25a', logo: 'builddora-logo-light.svg' },
  'g-utilities': { bg: '#b11f29', fg: '#ffffff', logo: 'g-utilities-logo-light.png' },
  'g-hotels': { bg: '#000000', fg: '#ffffff', accent: '#f5e000', logo: 'g-hotels-logo-light.png' },
  'g-clubs': { bg: '#006d68', fg: '#ffffff', logo: 'g-clubs-logo-light.png' },
  'g-lifestyle': { bg: '#440212', fg: '#ffffff', logo: 'g-lifestyle-logo-light.png' },
};

function CompanyTile({ e }) {
  const b = BRAND[e.slug];
  const body = (
    <>
      <div className="text-[12px] opacity-80 text-right" style={b.accent ? { color: b.accent, opacity: 1 } : undefined}>{e.area}</div>
      <div className="mt-auto">
        <img
          src={`/images/group/${b.logo}`}
          alt={e.name}
          className="mb-5 h-auto w-auto max-h-[84px] max-w-[85%] object-contain object-left"
          style={b.dark ? { filter: 'brightness(0)' } : undefined}
          loading="lazy"
        />
        <p className="text-[14px] leading-[1.7] opacity-85 font-light max-w-[320px]">{e.summary}</p>
        {e.link && <span className="mt-6 inline-block text-[11px] font-semibold tracking-[0.2em] uppercase border-b border-current/40 pb-1">{e.link.label} &rarr;</span>}
      </div>
    </>
  );
  const cls = 'flex flex-col min-h-[300px] p-7 md:p-8 transition-[filter] duration-300 hover:brightness-110';
  const style = { backgroundColor: b.bg, color: b.fg };
  if (!e.link) return <li className={cls} style={style}>{body}</li>;
  return (
    <li className="contents">
      {e.link.href ? (
        <a href={e.link.href} target="_blank" rel="noopener noreferrer" className={cls} style={style}>{body}</a>
      ) : (
        <Link to={e.link.to} className={cls} style={style}>{body}</Link>
      )}
    </li>
  );
}

export default function GGroup() {
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? entities : entities.filter((e) => e.category === filter);
  const count = (k) => entities.filter((e) => e.category === k).length;

  return (
    <PageShell
      active="GGroup"
      eyebrow="G Group"
      title={
        <>
          One group.
          <br />
          <span className="text-muted">8 companies in orbit.</span>
        </>
      }
      intro={G_GROUP.intro}
      crumbs={[{ label: 'G Group' }]}
      seoTitle="G Group | Companies and Capabilities"
      description="One group, eight companies: development, investment, construction, infrastructure, hotels, clubs, communities and lifestyle."
    >
      <section className="px-5 md:px-16 py-14 md:py-20 border-b border-glass">
        <div className="flex flex-wrap gap-3 mb-10" role="tablist" aria-label="Filter companies">
          <button type="button" className={chipClass(filter === 'all')} onClick={() => setFilter('all')} aria-pressed={filter === 'all'}>
            All companies <span className="opacity-60">{entities.length}</span>
          </button>
          {categories.map((c) => (
            <button key={c.key} type="button" className={chipClass(filter === c.key)} onClick={() => setFilter(c.key)} aria-pressed={filter === c.key}>
              {c.label} <span className="opacity-60">{count(c.key)}</span>
            </button>
          ))}
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-glass border border-glass">
          {shown.map((e) => <CompanyTile key={e.slug} e={e} />)}
        </ul>
      </section>

      <section className="px-5 md:px-16 py-14 md:py-24 border-b border-glass">
        <h2 className="text-3xl md:text-[44px] font-extralight leading-[1.15]">
          {G_GROUP.flowTitle}
          <br />
          <span className="text-muted">{G_GROUP.flowSubtitle}</span>
        </h2>
        <ol className="mt-14 grid grid-cols-1 md:grid-cols-5 gap-10 md:gap-6">
          {flow.map((f, i) => (
            <li key={f.step} className="relative pt-8 border-t border-glass-strong">
              <span className="absolute -top-[5px] left-0 h-[9px] w-[9px] rounded-full bg-white" aria-hidden="true" />
              <div className="text-[12px] text-muted mb-3">{String(i + 1).padStart(2, '0')} {f.step}</div>
              <div className="text-lg font-normal mb-2">{f.who}</div>
              <p className="text-[14px] leading-[1.7] text-muted font-light">{f.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-5 md:px-16 py-14 md:py-24 bg-obsidian">
        <h2 className="text-3xl md:text-[44px] font-extralight leading-[1.15] max-w-[640px]">
          {partner.title}
          <br />
          <span className="text-muted">{partner.subtitle}</span>
        </h2>
        <p className="mt-7 text-base md:text-lg font-light leading-[1.75] text-muted max-w-[560px]">{partner.text}</p>
        <Link to={CONTACT_PATH} className="mt-9 inline-block bg-white text-black text-xs font-semibold tracking-[0.14em] uppercase px-9 py-3.5 rounded-full hover:opacity-80 transition-opacity">
          {partner.cta}
        </Link>
      </section>
    </PageShell>
  );
}
