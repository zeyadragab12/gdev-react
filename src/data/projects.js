// Single source of truth for every project page, card, map pin and footer link.
//
// PLACEHOLDER CONTENT: locations, taglines, copy, amenities, unit types and
// master-plan zones below are drafts written for layout purposes. Replace them
// with approved project content (and real renders / master plans) before launch.
// Other figures (areas, unit counts) are left out on purpose, except Playa Ras El
// Hekma (real brochure areas, approximate) and the starting prices / BUA ranges in
// PRICING below, which come from Salesforce.

import playaMasterPlan from './playaMasterPlan.js';
import seashellRhMasterPlan from './seashellRhMasterPlan.js';
import seashellMasterPlan from './seashellMasterPlan.js';
import newKairoMasterPlan from './newKairoMasterPlan.js';

const IMG = {
  terrace: '/images/hero-terrace.webp',
  canal: '/images/gcairo-canal.webp',
  interior: '/images/interior.jpg',
  playa: '/images/seashell-playa.webp',
  villaDay: '/images/seashell-villa-day.webp',
  villaNight: '/images/seashell-villa-night.webp',
};

const CAPTIONS = {
  [IMG.terrace]: 'Terrace Living',
  [IMG.canal]: 'Waterfront',
  [IMG.interior]: 'Interiors',
  [IMG.playa]: 'Lagoon Front',
  [IMG.villaDay]: 'Villa Exterior',
  [IMG.villaNight]: 'Evening View',
};

// Playa Ras El Hekma: renders and plans extracted from the project brochures
// (see /public/images/playa-rh). File names carry the brochure page number.
const RH = (name) => `/images/playa-rh/${name}.jpg`;
const RH_IMG = {
  hero: RH('rh-62'),
  poolTerrace: RH('rh-11'),
  mansion: RH('rh-13'),
  livingPool: RH('rh-15'),
  seaViewVilla: RH('rh-29'),
  seaViewEvening: RH('rh-28'),
  beachHouse: RH('rh-35'),
  beachHouseTerrace: RH('rh-38'),
  twinHouse: RH('rh-49'),
  townHome: RH('rh-57'),
  horizon: RH('rh-63'),
  horizonPool: RH('rh-64'),
  grandBeachHouse: RH('rh-73'),
  grandBeachHouseFront: RH('rh-72'),
  lagoonBlocks: RH('rh-u-blocks'),
  sunset: RH('rh-cabanas'),
  masterplan: RH('rh-masterplan'),
};
Object.assign(CAPTIONS, {
  [RH_IMG.poolTerrace]: 'Pool Terrace',
  [RH_IMG.livingPool]: 'Indoor–Outdoor Living',
  [RH_IMG.seaViewEvening]: 'Sea View Villa',
  [RH_IMG.beachHouseTerrace]: 'Beach House Terrace',
  [RH_IMG.horizonPool]: 'Horizon Beach House',
  [RH_IMG.grandBeachHouseFront]: 'Grand Beach House',
});

const gallery = (...images) => images.map((src) => ({ src, caption: CAPTIONS[src] }));

const COASTAL_AMENITIES = [
  { icon: 'beach', label: 'Private Beach' },
  { icon: 'lagoon', label: 'Crystal Lagoons' },
  { icon: 'clubhouse', label: 'Beach Clubhouse' },
  { icon: 'pool', label: 'Swimming Pools' },
  { icon: 'dining', label: 'Beachfront Dining' },
  { icon: 'spa', label: 'Spa & Wellness' },
  { icon: 'kids', label: "Kids' Club" },
  { icon: 'security', label: '24/7 Security' },
];

const URBAN_AMENITIES = [
  { icon: 'park', label: 'Landscaped Parks' },
  { icon: 'clubhouse', label: 'Residents’ Clubhouse' },
  { icon: 'gym', label: 'Fitness Centre' },
  { icon: 'retail', label: 'Retail Promenade' },
  { icon: 'dining', label: 'Cafés & Dining' },
  { icon: 'kids', label: 'Kids’ Play Areas' },
  { icon: 'parking', label: 'Underground Parking' },
  { icon: 'security', label: '24/7 Security' },
];

const COASTAL_UNITS = (images) => [
  { type: 'Chalets', image: images[0], body: 'Light-filled chalets arranged around lagoons and gardens, designed for easy seasonal living.', highlights: ['Lagoon or garden views', 'Private terraces', 'Open-plan living'] },
  { type: 'Twin Houses', image: images[1], body: 'Paired residences offering the privacy of a villa with a shared architectural rhythm.', highlights: ['Private garden', 'Roof terrace', 'Dedicated parking'] },
  { type: 'Standalone Villas', image: images[2], body: 'Generous standalone villas set on the most private plots of the masterplan.', highlights: ['Private pool option', 'Panoramic views', 'Staff quarters'] },
  { type: 'Penthouses', image: images[3], body: 'Top-floor residences with expansive terraces looking out toward the sea.', highlights: ['Sea-facing terraces', 'Double-height living', 'Private roof'] },
];

const URBAN_UNITS = (images) => [
  { type: 'Apartments', image: images[0], body: 'Well-proportioned apartments overlooking landscaped courtyards and water features.', highlights: ['Courtyard views', 'Generous balconies', 'Smart-home ready'] },
  { type: 'Duplexes', image: images[1], body: 'Two-level homes that separate living and private quarters with a sculptural stair.', highlights: ['Private garden or roof', 'Double-height living', 'Guest suite'] },
  { type: 'Townhouses', image: images[2], body: 'Townhouses with their own entrances, bringing villa living into the city.', highlights: ['Private garden', 'Roof terrace', 'Dedicated parking'] },
  { type: 'Penthouses', image: images[3], body: 'Crowning residences with wraparound terraces and skyline views.', highlights: ['Wraparound terraces', 'Skyline views', 'Private lift lobby'] },
];

// coords are [lon, lat]; label = which side of the map pin the name sits
export const DESTINATIONS = [
  { id: 'ras-el-hekma', name: 'Ras El Hekma', region: 'Mediterranean Coast', coords: [28.02, 31.07], label: 'top' },
  { id: 'north-coast', name: 'North Coast', region: 'Mediterranean Coast', coords: [28.64, 31.0], label: 'bottom' },
  { id: 'cairo', name: 'Cairo', region: 'Capital Region', coords: [31.45, 30.03], label: 'left' },
  { id: 'sokhna', name: 'Ain Sokhna', region: 'Red Sea Coast', coords: [32.377, 29.731], label: 'right' },
];

export const PROJECTS = [
  {
    key: 'newkairo',
    name: 'NewKairo',
    destination: 'cairo',
    location: 'New Cairo',
    category: 'Urban Residences',
    image: IMG.canal,
    tagline: 'Neighbourhoods connected by parks, golf and everyday services.',
    overview: [
      'NewKairo brings together residential neighbourhoods, golf, sport, education and commercial spaces in New Cairo.',
      'The Golf master plan includes an international school, a sports club, a downtown district, retail hubs and a golf clubhouse. The Park master plan includes university campuses, schools, a hotel, a health park and a network of central, village and pocket parks.',
    ],
    lifestyle: [
      { title: 'Golf and sport', body: 'The Golf master plan brings together Newkairo Sports Club, a golf club and a golf clubhouse.', image: IMG.canal },
      { title: 'Daily destinations', body: 'A downtown district, commercial spaces and neighbourhood retail hubs provide places to shop and meet.', image: IMG.terrace },
      { title: 'A network of parks', body: 'The Park master plan connects central parks, village greens and pocket parks with residential services.', image: IMG.interior },
    ],
    amenities: URBAN_AMENITIES,
    units: URBAN_UNITS([IMG.interior, IMG.terrace, IMG.villaDay, IMG.canal]),
    zones: ['Residential clusters', 'Central park & canal', 'Clubhouse', 'Retail promenade', 'Sports courts', 'Main gate'],
    gallery: gallery(IMG.canal, IMG.interior, IMG.terrace, IMG.villaNight, IMG.villaDay, IMG.playa),
  },
  {
    key: 'seashell-rh',
    name: 'Seashell Ras El Hekma',
    destination: 'ras-el-hekma',
    location: 'Ras El Hekma',
    category: 'Coastal Resort',
    image: IMG.villaNight,
    tagline: 'Residential neighbourhoods and hospitality in Ras El Hekma.',
    overview: [
      'Seashell Ras El Hekma is a 729-acre development bringing residential neighbourhoods, commercial spaces, a five-star hotel and a sports club together on the Mediterranean coast.',
      'The master plan provides for 5,023 units, with 997,279 m² of built-up area and 1,044,742 m² of landscape and greenery.',
    ],
    lifestyle: [
      { title: 'Residential neighbourhoods', body: 'Homes form part of a wider master plan that brings residential life and shared facilities together.', image: IMG.villaDay },
      { title: 'Sport and community', body: 'A sports club and commercial spaces are included among the project components.', image: IMG.playa },
      { title: 'Coastal hospitality', body: 'A five-star hotel forms part of the development’s hospitality offering.', image: IMG.villaNight },
    ],
    amenities: COASTAL_AMENITIES,
    units: COASTAL_UNITS([IMG.villaDay, IMG.terrace, IMG.villaNight, IMG.interior]),
    zones: ['Beachfront villas', 'Lagoon chalets', 'Beach clubhouse', 'Central lagoon', 'Wellness & spa', 'Main gate'],
    gallery: gallery(IMG.villaNight, IMG.villaDay, IMG.interior, IMG.playa, IMG.terrace, IMG.canal),
  },
  {
    key: 'playa-rh',
    name: 'Playa Ras El Hekma',
    destination: 'ras-el-hekma',
    location: 'Ras El Hekma',
    category: 'Beachfront Living',
    image: RH_IMG.hero,
    tagline: 'Fully finished sea-view homes on the shores of Ras El Hekma.',
    overview: [
      'Playa Ras El Hekma is a 203-acre beachfront community offering fully finished sea-view homes. Its master plan provides for 1,389 units and 154,000 m² of landscape and greenery.',
      'Residential neighbourhoods, commercial spaces and a sports club sit alongside a planned five-star hotel operated by G Hotels, with 150 keys.',
    ],
    lifestyle: [
      { title: 'Modern Mediterranean architecture', body: 'Functional, avant-garde architecture in cool whites and earthy tones, seeking serenity, tranquillity and peace.', image: RH_IMG.poolTerrace },
      { title: 'Indoor and outdoor as one', body: 'Openings stack away completely so living rooms, terraces and pools become one big space, with glass to capture the view and the sea breeze.', image: RH_IMG.livingPool },
      { title: 'A spine for every pace', body: 'Cycling, skateboarding and jogging along the main spine, a sports complex for wellbeing and a downtown for friends and families.', image: RH_IMG.sunset },
    ],
    amenities: [
      { icon: 'beach', label: 'Beachfront Setting' },
      { icon: 'lagoon', label: 'Beachfront Lagoon Blocks' },
      { icon: 'spa', label: '5-Star Hotel' },
      { icon: 'gym', label: 'Sports Complex' },
      { icon: 'retail', label: 'Lively Downtown' },
      { icon: 'park', label: 'Main Spine & Greenery' },
    ],
    units: [
      { type: 'Beachfront Mansions', image: RH_IMG.mansion, body: 'Two mansion plans on the beachfront: a skylit ground floor of reception, dining and generous bedroom suites, with a basement living level below.', highlights: ['701 m² and 633 m² total', 'Basement living level', 'Skylit reception'] },
      { type: 'Sea View One-Storey Villas', image: RH_IMG.seaViewVilla, body: 'Single-level five-bedroom villas in Grand and Deluxe plans, with a large reception and dining room, a big terrace and an optional open or closed kitchen.', highlights: ['5 bedrooms', '330 m² net', 'Optional open or closed kitchen'] },
      { type: 'Beach House Villas', image: RH_IMG.beachHouse, body: 'Two-storey villas with reception and dining on the ground floor, bedrooms upstairs and private terraces, in 5-bedroom Grand and 4-bedroom Deluxe plans.', highlights: ['4 and 5 bedrooms', '264–304 m² net', 'Private terraces'] },
      { type: 'Twin Houses', image: RH_IMG.twinHouse, body: 'Paired four-bedroom homes in Grand and Deluxe plans, with reception and dining downstairs and the bedrooms above.', highlights: ['4 bedrooms', '205–208 m² net', 'Maid’s and driver’s rooms'] },
      { type: 'Town Homes', image: RH_IMG.townHome, body: 'Three-bedroom town homes with a ground-floor reception and kitchen, and the bedrooms and dressing rooms upstairs.', highlights: ['3 bedrooms', '186 m² net', 'Maid’s and driver’s rooms'] },
      { type: 'Horizon Beach Houses', image: RH_IMG.horizon, body: 'Contemporary beach houses in three- and four-bedroom plans, with a basement level and generous roof terraces.', highlights: ['3 and 4 bedrooms', '191–271 m² net', 'Roof terrace and basement'] },
      { type: 'Grand Beach Houses', image: RH_IMG.grandBeachHouse, body: 'Five Grand Beach House plans, from three-bedroom homes with roof access to four-bedroom homes with a roof room and terraces.', highlights: ['3 and 4 bedrooms', '176–277 m² net', 'Roof terraces'] },
      { type: 'G Cabanas & G-Lofts', image: RH_IMG.lagoonBlocks, body: 'Compact cabanas and corner cabanas and two- and three-bedroom lofts, set around the beachfront lagoons alongside four- to six-bedroom villas.', highlights: ['Cabanas from 35 m²', 'Lofts 122–194.5 m² net', 'Lagoon-front blocks'] },
    ],
    zones: ['Beachfront lagoon blocks', 'Main spine', 'Villa neighbourhoods', 'Central lagoons', 'Downtown & sports', 'Hotel'],
    gallery: gallery(RH_IMG.poolTerrace, RH_IMG.livingPool, RH_IMG.seaViewEvening, RH_IMG.beachHouseTerrace, RH_IMG.horizonPool, RH_IMG.grandBeachHouseFront),
    // Real master plan (colored, 17-04-2024), sea at the top. The brochures do not define
    // phases, so the six sections below are a vertical division of the plan from the
    // beach to the highway. UNIT ALLOCATION PER SECTION IS INDICATIVE: only the
    // beachfront blocks are documented (G Cabanas & G-Lofts brochure); confirm the rest.
    // `region` is [x, y, w, h] in image pixels.
    plan: {
      image: RH_IMG.masterplan,
      thumb: '/masterplans/thumbs/playa-rh.webp',
      width: 1409,
      height: 6711,
      alt: 'Master plan of Playa Ras El Hekma',
      caption: 'Playa Ras El Hekma · master plan',
      note: 'Indicative layout and unit allocation. All materials, dimensions and drawings are approximate and subject to change without notice.',
      phases: [
        {
          id: 'beach', label: 'Phase 1', title: 'Beach & Landscaped Park', status: 'Phase 1 · The shoreline', region: [0, 0, 1409, 640],
          body: 'The community opens onto the sea: a wide sandy beach backed by a landscaped park of winding paths, planting and open lawns.',
          highlights: ['Private beach', 'Landscaped beach park', 'Walking paths'],
          units: [],
        },
        {
          id: 'beachfront', label: 'Phase 2', title: 'Beachfront Lagoon Blocks', status: 'Phase 2 · Beachfront', region: [0, 620, 1409, 1060],
          body: 'Lagoon-centred blocks stepping back from the beach, each pairing a long lagoon with rows of cabanas, lofts and villas, with the beachfront mansions closest to the water.',
          highlights: ['Lagoon blocks', 'Cabanas & lofts', 'Beachfront mansions'],
          units: [
            { name: 'Beachfront Mansions', area: '633–701 m² total' },
            { name: 'Villas (4BR, 5BR, 6BR)', beds: 'Corner & middle plots' },
            { name: 'G-Lofts (3BR)', beds: '3 BR', area: '194.5 m² net' },
            { name: 'G-Lofts (2BR)', beds: '2 BR', area: '122 m² net' },
            { name: 'Corner Cabanas', area: '43 m² net' },
            { name: 'Cabanas', area: '35 m² net' },
          ],
        },
        {
          id: 'north', label: 'Phase 3', title: 'Northern Villa Quarter', status: 'Phase 3 · North', region: [0, 1660, 1409, 1250],
          body: 'Ordered streets of villas and twin houses on either side of a central green spine, a calm residential neighbourhood a short walk from the beach.',
          highlights: ['Villa neighbourhoods', 'Central green spine', 'Tree-lined streets'],
          units: [
            { name: 'Twin Houses', beds: '4 BR', area: '205–208 m² net' },
            { name: 'Beach House Villas', beds: '4–5 BR', area: '264–304 m² net' },
            { name: 'Town Homes', beds: '3 BR', area: '186 m² net' },
            { name: 'Sea View One-Storey Villas', beds: '5 BR', area: '330 m² net' },
          ],
        },
        {
          id: 'lagoon-north', label: 'Phase 4', title: 'Lagoon Quarter · North', status: 'Phase 4 · Central north', region: [0, 2890, 1409, 1240],
          body: 'Curving streets follow a ribbon of lagoons through the heart of the community, so most homes sit beside water and green.',
          highlights: ['Winding lagoons', 'Waterside villas', 'Main spine access'],
          units: [
            { name: 'Horizon Beach Houses', beds: '3–4 BR', area: '191–271 m² net' },
            { name: 'Grand Beach Houses', beds: '3–4 BR', area: '176–277 m² net' },
            { name: 'Beach House Villas', beds: '4–5 BR', area: '264–304 m² net' },
            { name: 'Twin Houses', beds: '4 BR', area: '205–208 m² net' },
          ],
        },
        {
          id: 'lagoon-south', label: 'Phase 5', title: 'Lagoon Quarter · South', status: 'Phase 5 · Central south', region: [0, 4110, 1409, 1240],
          body: 'The lagoon-and-garden pattern continues south, with generous green corridors between the neighbourhoods.',
          highlights: ['Winding lagoons', 'Green corridors', 'Waterside villas'],
          units: [
            { name: 'Grand Beach Houses', beds: '3–4 BR', area: '176–277 m² net' },
            { name: 'Horizon Beach Houses', beds: '3–4 BR', area: '191–271 m² net' },
            { name: 'Town Homes', beds: '3 BR', area: '186 m² net' },
            { name: 'Twin Houses', beds: '4 BR', area: '205–208 m² net' },
          ],
        },
        {
          id: 'gateway', label: 'Phase 6', title: 'Southern Park & Gateway', status: 'Phase 6 · The entrance', region: [0, 5320, 1409, 1391],
          body: 'A landscaped park and the community buildings sit beside the highway, forming the southern gateway to Playa Ras El Hekma.',
          highlights: ['Landscaped park', 'Community buildings', 'Highway access'],
          units: [],
        },
      ],
    },
  },
  {
    key: 'playa',
    name: 'Playa Ghazala',
    destination: 'north-coast',
    location: 'Ghazala Bay, North Coast',
    category: 'Beachfront Living',
    image: IMG.terrace,
    tagline: 'Beachfront living on the shores of Ghazala Bay.',
    overview: [
      'Playa Ghazala is a beachfront community in Ghazala Bay on the North Coast, known for its beach, Mediterranean views and sunsets.',
      'The 751-acre master plan provides for 3,600 units and 1,000,000 m² of landscape and greenery. Residential neighbourhoods are supported by a commercial strip, a main spine and a sports club.',
    ],
    lifestyle: [
      { title: 'Life by the beach', body: 'Ghazala Bay provides the setting for a community on one of the North Coast’s distinctive beaches.', image: IMG.terrace },
      { title: 'Landscape and community', body: 'The master plan brings residential neighbourhoods together with landscape, a main spine and a sports club.', image: IMG.playa },
      { title: 'Mediterranean sunsets', body: 'Sea views and sunsets are part of Playa Ghazala’s coastal setting.', image: IMG.villaNight },
    ],
    amenities: COASTAL_AMENITIES,
    units: COASTAL_UNITS([IMG.terrace, IMG.playa, IMG.villaDay, IMG.interior]),
    zones: ['Beachfront chalets', 'Garden villas', 'Pool gardens', 'Beach club', 'Sports area', 'Main gate'],
    gallery: gallery(IMG.terrace, IMG.playa, IMG.villaNight, IMG.interior, IMG.villaDay, IMG.canal),
  },
  {
    key: 'seashell',
    name: 'Seashell',
    destination: 'north-coast',
    location: 'North Coast',
    category: 'Chalets & Villas',
    image: IMG.villaDay,
    tagline: 'A kilometre of Mediterranean beachfront, with homes and hospitality.',
    overview: [
      'Seashell brings residential neighbourhoods, commercial spaces and a five-star hotel together along a one-kilometre beach on the North Coast.',
      'Its master plan covers 1,086,137 m², with 1,000 units and 511,399 m² of landscape and greenery. The hotel is operated by G Hotels and has 182 keys.',
    ],
    lifestyle: [
      { title: 'A kilometre of beach', body: 'The Mediterranean shoreline defines Seashell’s North Coast setting.', image: IMG.villaDay },
      { title: 'Landscape and greenery', body: 'The master plan includes 511,399 m² of landscape and greenery alongside its residential neighbourhoods.', image: IMG.terrace },
      { title: 'G Hotels at Seashell', body: 'The five-star hotel offers 182 keys across rooms, suites, lofts, apartments, penthouses and beach cabins.', image: IMG.villaNight },
    ],
    amenities: COASTAL_AMENITIES,
    units: COASTAL_UNITS([IMG.villaDay, IMG.villaNight, IMG.terrace, IMG.interior]),
    zones: ['Beachfront villas', 'Chalet clusters', 'Central clubhouse', 'Beach promenade', 'Pools', 'Main gate'],
    gallery: gallery(IMG.villaDay, IMG.villaNight, IMG.interior, IMG.terrace, IMG.playa, IMG.canal),
  },
  {
    key: 'cityview',
    name: 'City View',
    destination: 'cairo',
    location: 'Cairo',
    category: 'Urban Living',
    image: IMG.interior,
    tagline: 'An established community in 6th of October City.',
    overview: [
      'Launched in 1998, City View is an established residential community in 6th of October City, with landscapes and views towards the Pyramids of Giza.',
      'The master plan covers 594,621 m² and provides for 950 units. Residential neighbourhoods are complemented by social amenities, a sports club, a nursery and a hotel.',
    ],
    lifestyle: [
      { title: 'A landscape with history', body: 'City View’s latest extension brings residential landscapes together with views towards the Pyramids of Giza.', image: IMG.interior },
      { title: 'Lido Club', body: 'The community’s sports club is presented with a land area of 8,600 m² and facilities for 1,100 users.', image: IMG.canal },
      { title: 'Hospitality at City View', body: 'The presentation includes a five-star G Hotels property with 57 keys, shown as under development.', image: IMG.terrace },
    ],
    amenities: URBAN_AMENITIES,
    units: URBAN_UNITS([IMG.interior, IMG.canal, IMG.terrace, IMG.villaNight]),
    zones: ['Residential towers', 'Landscaped podium', 'Clubhouse', 'Retail frontage', 'Kids’ area', 'Main gate'],
    gallery: gallery(IMG.interior, IMG.canal, IMG.terrace, IMG.villaNight, IMG.villaDay, IMG.playa),
  },
  {
    key: 'ainbay',
    name: 'Einbay',
    destination: 'sokhna',
    location: 'Ain Sokhna',
    category: 'Red Sea Retreat',
    image: IMG.villaNight,
    tagline: 'Homes, golf and hospitality on the Red Sea.',
    overview: [
      'Einbay is a Red Sea community in Ain Sokhna, bringing homes, leisure and golf together within reach of Cairo.',
      'The 429-acre master plan provides for 1,802 units and 1,100,000 m² of landscape and greenery. Its five-star hotel is operated by G Hotels and offers 216 keys.',
    ],
    lifestyle: [
      { title: 'A Red Sea setting', body: 'Einbay brings residential and leisure spaces together on the shores of Ain Sokhna.', image: IMG.villaDay },
      { title: 'Golf and leisure', body: 'A golf course and leisure activities form part of the destination’s offering.', image: IMG.terrace },
      { title: 'G Hotels in El Sokhna', body: 'The five-star hotel offers 216 keys, including king rooms, twin rooms, accessible rooms and suites.', image: IMG.villaNight },
    ],
    amenities: COASTAL_AMENITIES,
    units: COASTAL_UNITS([IMG.villaNight, IMG.villaDay, IMG.playa, IMG.interior]),
    zones: ['Terraced chalets', 'Bay-view villas', 'Beach club', 'Infinity pools', 'Marina walk', 'Main gate'],
    gallery: gallery(IMG.villaNight, IMG.terrace, IMG.villaDay, IMG.playa, IMG.interior, IMG.canal),
  },
];

// Master-plan phases. `shapes` index into the zones/plan shapes in ProjectDetail,
// `view` is the [x, y, w, h] the plan zooms to (keep w/h at 1.6:1). Placeholder
// copy: swap for the real phasing once the official master plan is supplied.
const makePhases = (zones) => [
  { id: 'phase-1', label: 'Phase 1', title: 'Arrival & First Neighbourhood', status: 'Phase 1', shapes: [1, 5], view: [40, 200, 440, 275],
    body: `The opening phase sets the tone: ${zones[5].toLowerCase()} and the first residential neighbourhood, delivered together so the community feels complete from day one.`,
    highlights: [zones[1], zones[5]] },
  { id: 'phase-2', label: 'Phase 2', title: 'The Heart of the Community', status: 'Phase 2', shapes: [2, 4], view: [340, 130, 400, 250],
    body: `Phase two brings the social centre online: ${zones[2].toLowerCase()} and ${zones[4].toLowerCase()} anchor daily life for residents.`,
    highlights: [zones[2], zones[4]] },
  { id: 'phase-3', label: 'Phase 3', title: 'Frontage & Villas', status: 'Phase 3', shapes: [0], view: [30, 50, 680, 425],
    body: `The ${zones[0].toLowerCase()} line the primary frontage, taking the best aspect on the site.`,
    highlights: [zones[0]] },
  { id: 'phase-4', label: 'Phase 4', title: 'Signature Feature', status: 'Phase 4', shapes: [3], view: [370, 210, 400, 250],
    body: `The final phase completes the masterplan around ${zones[3].toLowerCase()}, the signature feature of the community.`,
    highlights: [zones[3]] },
];

// Starting price (EGP, lowest total unit price) and gross BUA range (m²) per project.
// Source: GDev_Website_Starting_Prices_BUA.xlsx (Salesforce Unit__c, pulled 29 Nov 2026),
// "By Project" sheet; residential, non-add-on units that are Available/Reserved/Contracted.
// City View combines its three sheet entries (Phase 2, 2.0, Elements). New Giza is excluded
// on purpose. Contracted units keep their historic sold price, so for sold-out projects the
// figure can be old: `availableFrom` is the lowest price among units still Available (null =
// none on the market right now).
//
// `realPhases` are the real Salesforce phases ("By Phase" sheet), shown in the Phases & Pricing
// section; the drawn master-plan areas are separate and not yet matched to them. Rows are
// [name, startingPrice, availableFrom, [minBua, maxBua]] under an optional group (neighbourhood).
// Left out: Seashell Ras El Hekma 01/Q (a single unit). Einbay has one phase, so no list.
const ph = (group, rows) => rows.map(([name, startingPrice, availableFrom, bua]) => ({ group, name, startingPrice, availableFrom, bua }));

const PRICING = {
  newkairo: {
    startingPrice: 7875000, availableFrom: 12741000, bua: [75, 1500],
    realPhases: [
      ...ph('Neon Views', [
        ['Neon Views 01', 17100000, 19233000, [180, 260]],
        ['Neon Views 02', 18317000, 19233000, [180, 260]],
      ]),
      ...ph('Golf', [
        ['Golf Views', 32946000, 37816000, [254, 1500]],
        ['Urban Living', 11780000, 12741000, [120, 328]],
        ['Urban Living 03', 7875000, null, [75, 194]],
      ]),
    ],
  },
  'seashell-rh': {
    startingPrice: 7200000, availableFrom: 15484000, bua: [48, 570],
    realPhases: [
      ...ph('', [
        ['Lagoon View', 7200000, 18040000, [48, 331]],
        ['Lagoon View 02', 12118000, 16089000, [90, 264]],
        ['Phase 01/C', 9500000, 15484000, [71, 218]],
        ['Phase 01X/B', 24000000, 64796000, [176, 570]],
        ['Phase 01Y/B', 24000000, 76577000, [176, 570]],
        ['Phase 02/B', 26500000, 26500000, [176, 304]],
        ['Phase 02/X', 30000000, 30000000, [176, 268]],
        ['Cabins', 28000000, null, [120, 129]],
      ]),
      ...ph('Cabins neighbourhood', [
        ['G Residence', 20680000, 30631000, [48, 386]],
        ['G Villas', 30631000, 83161000, [101, 386]],
      ]),
    ],
  },
  'playa-rh': {
    startingPrice: 9230000, availableFrom: 15340000, bua: [71, 701],
    realPhases: ph('', [
      ['Phase 1', 11400000, 26000000, [174, 701]],
      ['Phase 2', 17600000, 26000000, [176, 304]],
      ['Phase 3', 9230000, 15340000, [71, 282]],
      ['Cabins', 17000000, 38000000, [125, 203]],
    ]),
  },
  playa: {
    startingPrice: 3850000, availableFrom: 21394000, bua: [47, 790],
    realPhases: [
      ...ph('Phase 1', [
        ['Phase 1/A', 4200000, 72946000, [170, 790]],
        ['Phase 1/B', 4400000, 41800000, [126, 399]],
        ['Phase 1/C', 4400000, null, [126, 323]],
        ['Phase 1/D', 4375000, 72946000, [170, 336]],
        ['Phase 1/E', 3850000, null, [126, 291]],
        ['Phase 1/F', 5280000, 41600000, [170, 399]],
      ]),
      ...ph('Phase 2', [
        ['Phase 2A', 4800000, 43264000, [170, 708]],
        ['Phase 2B', 4500000, 40921000, [170, 369]],
        ['G Type', 4440000, null, [120, 220]],
      ]),
      ...ph('G Village', [
        ['G Village Phase 1', 3960000, null, [120, 220]],
        ['G Village Phase 2', 9000000, 22350000, [120, 220]],
        ['G Village Phase 3', 14345000, 21394000, [151, 179]],
      ]),
      ...ph('Beach, Villas & Cabins', [
        ['G Beach Residence', 4000000, null, [47, 168]],
        ['G Villas', 9525000, null, [155, 557]],
        ['Cabins', 6250000, null, [60, 316]],
      ]),
    ],
  },
  seashell: {
    startingPrice: 1059711, availableFrom: null, bua: [146, 965],
    realPhases: ph('', [
      ['Dwellings', 1440294, null, [146, 264]],
      ['Elements', 1611900, null, [220, 965]],
      ['Levels', 1550000, null, [175, 543]],
      ['Sky', 1059711, null, [251, 832]],
    ]),
  },
  cityview: {
    startingPrice: 3100000, availableFrom: null, bua: [112, 720],
    realPhases: ph('', [
      ['City View 2.0', 3100000, null, [112, 404]],
      ['Elements', 3600000, null, [165, 720]],
      ['Phase 2', 4165000, null, [170, 235]],
    ]),
  },
  ainbay: { startingPrice: 1150000, availableFrom: null, bua: [80, 325] },
};

export const formatEgp = (n) => `EGP ${n.toLocaleString('en-US')}`;
export const formatBua = ([min, max]) => `${min.toLocaleString('en-US')} – ${max.toLocaleString('en-US')} m²`;

PROJECTS.forEach((p) => {
  p.phases = makePhases(p.zones);
  Object.assign(p, PRICING[p.key]);
});

// Real, image-based master plan (TEST: attached to `playa`). Data and editing notes live in playaMasterPlan.js.
PROJECTS.find((p) => p.key === 'playa').plan = playaMasterPlan;
PROJECTS.find((p) => p.key === 'seashell-rh').plan = seashellRhMasterPlan;
PROJECTS.find((p) => p.key === 'seashell').plan = seashellMasterPlan;
PROJECTS.find((p) => p.key === 'newkairo').plan = newKairoMasterPlan;

// Edits saved by the dev editors (/dev/projects, /dev/masterplan-editor) live in
// ./overrides/<key>.json and win over the code defaults above. Top-level fields replace the
// project's. `plan` replaces plan fields (or creates the plan, if the project had none);
// `plan.phases` is { [phaseId]: patch } merged into each phase, an unknown id adds a phase,
// null deletes one; `plan.order` is the phase order.
const OVERRIDES = import.meta.glob('./overrides/*.json', { eager: true, import: 'default' });
Object.entries(OVERRIDES).forEach(([file, { plan: planPatch, ...rest }]) => {
  const project = PROJECTS.find((p) => p.key === file.match(/([^/]+)\.json$/)[1]);
  if (!project) return;
  Object.assign(project, rest);
  if (!planPatch) return;
  const { phases: patches = {}, order, ...planRest } = planPatch;
  if (!project.plan && !planRest.image) return;
  project.plan = Object.assign(project.plan ?? { phases: [] }, planRest);
  const known = new Set(project.plan.phases.map((ph) => ph.id));
  const merged = [
    ...project.plan.phases.map((ph) => (patches[ph.id] === null ? null : { ...ph, ...patches[ph.id] })),
    ...Object.entries(patches)
      .filter(([id, patch]) => patch && !known.has(id))
      .map(([id, patch]) => ({ id, ...patch })),
  ].filter(Boolean);
  if (order) merged.sort((x, y) => (order.indexOf(x.id) + 1 || 1e9) - (order.indexOf(y.id) + 1 || 1e9));
  project.plan.phases = merged;
});

export const projectPath = (key) => `/community/${key}`;
export const getProject = (key) => PROJECTS.find((p) => p.key === key);
