// Newest first. `date` is ISO (YYYY-MM-DD); `body` is an array of paragraphs.
export const NEWS = [
  {
    slug: 'launch-of-newkairo',
    title: 'Launch of NewKairo',
    date: '2026-11-29',
    category: 'Launch',
    image: '/images/newkairo-masterplan.jpg',
    excerpt:
      'G Developments launches NewKairo, a New Cairo community bringing together residential neighbourhoods, golf, sport, education and commercial spaces.',
    body: [
      'G Developments is pleased to announce the launch of NewKairo, a new community in New Cairo that brings together residential neighbourhoods, golf, sport, education and commercial spaces.',
      'The Golf master plan includes an international school, a sports club, a downtown district, retail hubs and a golf clubhouse. The Park master plan includes university campuses, schools, a hotel, a health park and a network of central, village and pocket parks.',
      'Neighbourhoods are connected by parks, golf and everyday services, so daily life, leisure and learning sit within the same community.',
      'To explore the master plan or request current details, visit the NewKairo page or contact our team.',
    ],
    cta: { to: '/community/newkairo', label: 'Explore NewKairo' },
    // optional: when set, "Read story" opens this external page (new tab) instead of the local article
    href: 'https://www.newkairo.com/en',
  },
];

export const NEWS_PATH = '/news';
export const newsPath = (slug) => `${NEWS_PATH}/${slug}`;
export const getNews = (slug) => NEWS.find((n) => n.slug === slug);

export const formatNewsDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
