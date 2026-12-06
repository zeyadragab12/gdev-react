import { Link, useParams } from 'react-router-dom';
import PageShell from '../components/PageShell.jsx';
import NotFound from './NotFound.jsx';
import { NEWS, NEWS_PATH, newsPath, getNews, formatNewsDate } from '../data/news.js';
import { CONTACT_PATH } from '../data/siteMap.js';

const pill =
  'inline-block border border-champagne text-xs font-semibold tracking-[0.14em] uppercase px-9 py-3.5 rounded-full transition-colors';

function Meta({ item }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold tracking-[0.24em] uppercase text-muted">
      <span>{item.category}</span>
      <span className="w-6 h-px bg-glass-strong" aria-hidden="true" />
      <time dateTime={item.date}>{formatNewsDate(item.date)}</time>
    </div>
  );
}

function Cover({ item, className = '' }) {
  return (
    <div className={`overflow-hidden bg-obsidian ${className}`}>
      <div
        className="theme-dark h-full w-full bg-cover bg-center transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        style={{ backgroundImage: `url('${item.image}')` }}
      />
    </div>
  );
}

// Story link: external (new tab) when the story has an `href`, otherwise its local article page.
function StoryLink({ item, className, children }) {
  if (item.href) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={newsPath(item.slug)} className={className}>
      {children}
    </Link>
  );
}

function ReadLink({ children }) {
  return (
    <span className="inline-block text-[11px] font-semibold tracking-[0.2em] uppercase border-b border-current/40 pb-1 group-hover:border-current transition-colors">
      {children} &rarr;
    </span>
  );
}

// Large card: image beside the text, square corners and thin borders like the rest of the site.
function FeaturedCard({ item }) {
  return (
    <StoryLink item={item} className="group grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] border border-glass hover:border-glass-strong transition-colors">
      <Cover item={item} className="aspect-[16/11] lg:aspect-auto lg:min-h-[480px]" />
      <div className="flex flex-col justify-center p-7 md:p-12">
        <Meta item={item} />
        <h2 className="mt-6 text-3xl md:text-[44px] font-extralight leading-[1.12]">{item.title}</h2>
        <p className="mt-5 text-[15px] md:text-base font-light leading-[1.8] text-muted max-w-[480px]">{item.excerpt}</p>
        <div className="mt-9">
          <ReadLink>Read story</ReadLink>
        </div>
      </div>
    </StoryLink>
  );
}

function NewsCard({ item }) {
  return (
    <StoryLink item={item} className="group flex h-full flex-col border border-glass hover:border-glass-strong transition-colors">
      <Cover item={item} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col p-7">
        <Meta item={item} />
        <h2 className="mt-5 text-2xl font-extralight leading-[1.2]">{item.title}</h2>
        <p className="mt-3 text-[14px] font-light leading-[1.75] text-muted">{item.excerpt}</p>
        <div className="mt-auto pt-6">
          <ReadLink>Read story</ReadLink>
        </div>
      </div>
    </StoryLink>
  );
}

// Shown under the stories while there are only a few, so the page never looks unfinished.
function MoreSoon() {
  return (
    <div className="flex flex-col gap-6 border border-dashed border-glass-strong p-7 md:p-10 md:flex-row md:items-center md:justify-between">
      <div>
        <div className="text-[11px] font-semibold tracking-[0.24em] uppercase text-muted mb-3">Stay informed</div>
        <p className="text-xl md:text-2xl font-extralight leading-[1.3]">More updates coming soon.</p>
        <p className="mt-2 text-[14px] font-light leading-[1.75] text-muted max-w-[480px]">
          Ask our team to be the first to hear about new launches, milestones and events.
        </p>
      </div>
      <Link to={CONTACT_PATH} className={`${pill} flex-none text-center text-champagne hover:bg-champagne hover:text-obsidian`}>
        Contact our team
      </Link>
    </div>
  );
}

function NewsList() {
  const [featured, ...rest] = NEWS;

  return (
    <PageShell
      active="News"
      eyebrow="Newsroom"
      title={
        <>
          News &amp;
          <br />
          <span className="text-muted">announcements.</span>
        </>
      }
      intro="Project launches, milestones and updates from G Developments."
      crumbs={[{ label: 'News' }]}
      seoTitle="News | G Developments"
      description="Read the latest news, launches and announcements from G Developments."
    >
      <section className="px-5 md:px-16 py-14 md:py-20">
        {featured && <FeaturedCard item={featured} />}

        {rest.length > 0 && (
          <ul className="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {rest.map((n) => (
              <li key={n.slug}>
                <NewsCard item={n} />
              </li>
            ))}
          </ul>
        )}

        {NEWS.length < 3 && (
          <div className="mt-10">
            <MoreSoon />
          </div>
        )}
      </section>
    </PageShell>
  );
}

function NewsArticle({ item }) {
  const others = NEWS.filter((n) => n.slug !== item.slug).slice(0, 2);

  return (
    <PageShell
      active="News"
      eyebrow={`${item.category} · ${formatNewsDate(item.date)}`}
      title={item.title}
      crumbs={[{ label: 'News', to: NEWS_PATH }, { label: item.title }]}
      seoTitle={`${item.title} | G Developments`}
      description={item.excerpt}
    >
      <div className="theme-dark h-[260px] md:h-[520px] bg-obsidian bg-cover bg-center" style={{ backgroundImage: `url('${item.image}')` }} role="img" aria-label={item.title} />

      <section className="px-5 md:px-16 py-14 md:py-24 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-14 lg:gap-24 border-b border-glass">
        <article className="max-w-[760px]">
          <p className="text-xl md:text-[28px] font-extralight leading-[1.5]">{item.body[0]}</p>
          <div className="mt-10 flex flex-col gap-6">
            {item.body.slice(1).map((p) => (
              <p key={p} className="text-base md:text-lg font-light leading-[1.85] text-muted">{p}</p>
            ))}
          </div>
        </article>

        <aside className="lg:sticky lg:top-32 self-start border border-glass p-7 flex flex-col gap-4">
          <div className="text-[11px] font-semibold tracking-[0.24em] uppercase text-muted">Next step</div>
          <Link to={item.cta.to} className={`${pill} text-center bg-champagne text-obsidian hover:bg-transparent hover:text-champagne`}>
            {item.cta.label}
          </Link>
          <Link to={CONTACT_PATH} className={`${pill} text-center text-champagne hover:bg-champagne hover:text-obsidian`}>
            Contact our team
          </Link>
          <Link to={NEWS_PATH} className="mt-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-muted hover:text-champagne transition-colors">
            &larr; All news
          </Link>
        </aside>
      </section>

      {others.length > 0 && (
        <section className="px-5 md:px-16 py-14 md:py-20">
          <h2 className="text-2xl md:text-[34px] font-extralight mb-8">More news</h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {others.map((n) => (
              <li key={n.slug}>
                <Link to={newsPath(n.slug)} className="group flex items-center gap-5 border border-glass hover:border-glass-strong p-4 transition-colors">
                  <Cover item={n} className="h-24 w-28 flex-none" />
                  <div className="text-lg font-extralight leading-snug">{n.title}</div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageShell>
  );
}

export default function News() {
  const { slug } = useParams();
  if (!slug) return <NewsList />;
  const item = getNews(slug);
  return item ? <NewsArticle item={item} /> : <NotFound />;
}
