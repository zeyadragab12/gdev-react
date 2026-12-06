// Shared by the home-page search bar and the Communities page, so both agree on what
// "Location", "Property type" and "Lifestyle" mean. Unit types are grouped into a few
// plain-language property types so the list stays short.
import { DESTINATIONS, PROJECTS } from './projects.js';

export const TYPE_GROUPS = [
  { id: 'apartments', label: 'Apartments & Penthouses', short: 'Apartments', test: /apartment|duplex|penthouse/i },
  { id: 'villas', label: 'Villas & Beach Houses', short: 'Villas', test: /villa|mansion|beach house/i },
  { id: 'townhouses', label: 'Townhouses & Twin Houses', short: 'Townhouses', test: /town|twin/i },
  { id: 'chalets', label: 'Chalets, Cabanas & Lofts', short: 'Chalets', test: /chalet|cabana|loft/i },
];

export const typesOf = (p) => TYPE_GROUPS.filter((g) => (p.units ?? []).some((u) => g.test.test(u.type)));

export const LOCATIONS = DESTINATIONS.filter((d) => PROJECTS.some((p) => p.destination === d.id)).map((d) => ({ value: d.id, label: d.name }));
export const LIFESTYLES = [...new Set(PROJECTS.map((p) => p.category))].map((c) => ({ value: c, label: c }));
export const TYPES = TYPE_GROUPS.map((g) => ({ value: g.id, label: g.label }));

// every filter is optional; an empty string means "any"
export function filterProjects({ location = '', type = '', lifestyle = '' } = {}) {
  return PROJECTS.filter(
    (p) =>
      (!location || p.destination === location) &&
      (!lifestyle || p.category === lifestyle) &&
      (!type || typesOf(p).some((t) => t.id === type)),
  );
}
