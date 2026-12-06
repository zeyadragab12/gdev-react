// Single source of truth for the About Us / G Group page tree — Nav, Footer, hubs and routes all read this.
// Copy comes from G_Developments_Website_Content_Master.docx (draft copy: facts marked unverified there are left out, not guessed).

export const COMMUNITY_PATH = '/community';
export const LATEST_LAUNCHES_PATH = '/community/latest-launches';
export const G_GROUP_PATH = '/g-group';
export const CONTACT_PATH = '/contact';
export const MAP_PATH = '/map';

export const ABOUT_PAGES = [
  {
    slug: 'vision-mission',
    label: 'Vision, Mission & Values',
    title: 'The principles behind every decision',
    summary: 'Read about the principles that guide our decisions.',
    intro: 'Our vision sets our direction. Our mission guides our work. Our values shape how we work with customers, colleagues, partners and the communities around our projects.',
    description: 'Read the vision, mission and values that guide G Developments’ decisions, relationships and approach to real estate development.',
    seoTitle: 'Vision, Mission and Values | G Developments',
  },
  {
    slug: 'board',
    label: 'Board Members',
    title: 'Governance and strategic oversight',
    summary: 'Meet the board responsible for governance and strategic oversight.',
    intro: 'The Board provides oversight and direction for the company’s long-term priorities. Its responsibilities include reviewing strategy, monitoring performance, overseeing risk and supporting responsible decision-making in line with the company’s governance framework.',
    description: 'Meet the board members responsible for governance, strategic oversight and supporting the long-term direction of G Developments.',
    seoTitle: 'Board Members | G Developments',
  },
  {
    slug: 'executive-team',
    label: 'Executive Team',
    title: 'The people turning plans into progress',
    summary: 'Get to know the leaders responsible for business operations and delivery.',
    intro: 'Our executive team leads the day-to-day work behind our business, coordinating people, expertise and resources to move projects forward and serve customers.',
    description: 'Meet the leadership team guiding G Developments’ strategy, operations, project delivery and customer experience.',
    seoTitle: 'Executive Team | G Developments',
  },
  {
    slug: 'sustainability',
    label: 'CSR & Sustainability',
    title: 'Responsible development starts with thoughtful choices',
    summary: 'Learn about our approach to responsible business and community impact.',
    intro: 'The places we develop influence the daily lives of residents, workers, visitors and surrounding communities. We aim to consider these relationships throughout planning, construction and operation, while working within applicable regulations and the requirements of each project.',
    description: 'Learn about G Developments’ approach to responsible business, community engagement, environmental awareness and sustainable development.',
    seoTitle: 'CSR and Sustainability | G Developments',
  },
];

export const aboutPath = (slug) => (slug ? `/about-us/${slug}` : '/about-us');
export const getAboutPage = (slug) => ABOUT_PAGES.find((p) => p.slug === slug);

export const VISION = {
  vision: 'To set the benchmark for trusted, sustainable, and innovative real estate development — creating future-ready communities where people truly belong and thrive.',
  mission: 'Delivering exceptional experiences that enrich lives and create lasting value for people and communities alike.',
  values: [
    { title: 'Customer focus', text: 'We listen carefully, communicate clearly and work to understand what matters to the people who choose our developments.' },
    { title: 'Integrity', text: 'We aim to communicate honestly, act responsibly and make decisions in line with our commitments and applicable requirements.' },
    { title: 'Quality', text: 'We pay attention to planning, design, execution and the details that influence the customer experience.' },
    { title: 'Accountability', text: 'We take ownership of our responsibilities, follow through on commitments and learn from feedback.' },
    { title: 'Collaboration', text: 'We value the contribution of colleagues, consultants, contractors, partners and customers.' },
    { title: 'Long-term thinking', text: 'We consider how decisions affect residents, communities, business partners and the future use of each development.' },
  ],
  practice: [
    'Set clear expectations and explain project information in accessible language.',
    'Maintain defined processes for customer enquiries, feedback and follow-up.',
    'Coordinate across teams and partners throughout the project lifecycle.',
    'Review performance and use feedback to improve the customer experience.',
    'Follow applicable laws, regulations, safety requirements and company policies.',
  ],
};

export const GOVERNANCE =
  'G Developments aims to maintain clear responsibilities, appropriate oversight and accountable decision-making. The company’s governance practices are designed to support its business strategy, meet applicable legal requirements and protect the interests of relevant stakeholders.';

export const LEADERS = [
  { name: 'Mahmoud El-Gamal', role: 'Co-founder' },
  { name: 'Salah Diab', role: 'Co-founder' },
];

export const TEAM_NOTE =
  'Real estate development depends on coordination across planning, design, construction, commercial operations, customer service and support functions. Our leadership team works across these areas to align priorities, monitor progress and address issues with clear ownership.';

export const SUSTAINABILITY = {
  approach: [
    { title: 'Community engagement', text: 'We value respectful communication with residents, customers, local stakeholders and partners.' },
    { title: 'Environmental awareness', text: 'We seek to understand the environmental considerations relevant to each project and to apply approved measures where appropriate.' },
    { title: 'Health and safety', text: 'We expect relevant teams and contractors to follow applicable health and safety requirements and the project-specific procedures in place.' },
    { title: 'Ethical business', text: 'We aim to conduct business responsibly, with clear expectations for employees, suppliers and business partners.' },
    { title: 'People and opportunity', text: 'Our people and partners contribute to the quality of our work.' },
  ],
  certifications: ['ISO 9001', 'LEED', 'OHSAS 18001'],
  green: 'G Developments considers landscape and shared open space as part of community planning. Greenery, parks and outdoor spaces help shape the everyday experience of our residential and coastal destinations.',
  commitments: 'We believe responsible business requires clear priorities and honest reporting. As our programmes develop, we will share verified initiatives, progress measures and relevant updates through this page.',
};

export const G_GROUP = {
  title: 'One group. 8 companies in orbit.',
  intro: 'From investment and infrastructure to the hotels, clubs and communities people live in, every G Group company circles the same idea.',
  categories: [
    { key: 'development', label: 'Development & investment' },
    { key: 'build', label: 'Build & infrastructure' },
    { key: 'hospitality', label: 'Hospitality & lifestyle' },
  ],
  // Names confirmed by the client. Cards read this list; external links open in a new tab.
  entities: [
    { slug: 'g-developments', name: 'G Developments', area: 'Real estate development', category: 'development', summary: 'Residential and coastal destinations across Cairo and the North Coast.', link: { to: COMMUNITY_PATH, label: 'Explore our communities' } },
    { slug: 'g-communities', name: 'G Communities', area: 'Community management', category: 'development', summary: 'Runs our communities after handover: facilities, security and resident services.', link: { href: 'https://gcommunities.eg', label: 'gcommunities.eg' } },
    { slug: 'g-investments', name: 'G Investments', area: 'Investment', category: 'development', summary: 'Land, capital and partnerships behind every new project.' },
    { slug: 'builddora', name: 'BuildDora', area: 'Construction', category: 'build', summary: 'The group’s construction company, delivering G Developments’ communities from groundwork to handover.' },
    { slug: 'g-utilities', name: 'G Utilities', area: 'Infrastructure', category: 'build', summary: 'Water, power and infrastructure services for our destinations.' },
    { slug: 'g-hotels', name: 'G Hotels', area: 'Hospitality', category: 'hospitality', summary: 'Hotels including The G Seashell and The G Einbay.' },
    { slug: 'g-clubs', name: 'G Clubs', area: 'Clubs', category: 'hospitality', summary: 'Beach, sports and social clubs for residents and members.' },
    { slug: 'g-lifestyle', name: 'G Lifestyle', area: 'Lifestyle', category: 'hospitality', summary: 'Dining, retail and leisure experiences in our destinations.', link: { href: 'https://glifestyle.eg', label: 'glifestyle.eg' } },
  ],
  flowTitle: 'How the group works together',
  flowSubtitle: 'One destination, 8 companies',
  flow: [
    { step: 'Invest', who: 'G Investments', text: 'Secures land and capital.' },
    { step: 'Build', who: 'BuildDora', text: 'Delivers on site.' },
    { step: 'Connect', who: 'G Utilities', text: 'Water, power, infrastructure.' },
    { step: 'Sell', who: 'G Developments', text: 'Launches and sells homes.' },
    { step: 'Live', who: 'Communities, Hotels, Clubs, Lifestyle', text: 'Run the destination day to day.' },
  ],
  partner: {
    title: 'Working with G Group',
    subtitle: 'Partners, suppliers, investors',
    text: 'For partnerships, supplier registration or investor relations, contact the group office directly.',
    cta: 'Contact group office',
  },
};
