import { useEffect, useMemo, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { DESTINATIONS, PROJECTS } from '../../data/projects.js';
import { PROJECT_GEO } from '../../data/projectGeo.js';
import { DESTINATION_ZONES, ZONE_PRESETS } from '../../data/destinationZones.js';
import { clippedPlanUrl, footprint, hasBoundary, mapPlan, unionBounds } from './geo.js';
import normalizePhases from '../masterplan/normalizePhases.js';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;
const STYLE = import.meta.env.VITE_MAPBOX_STYLE || 'mapbox://styles/mapbox/satellite-streets-v12';

const EGYPT_BOUNDS = [[24.7, 21.9], [36.9, 31.8]];
const CHAMPAGNE = '#f5f4f0';
const FONT = ['DIN Pro Medium', 'Arial Unicode MS Regular'];
const FLY_MS = 2400;

// Visual variants (try them at /dev/home-map-styles). Shape: { base, tone, planTone, area, pins, labels, accent }.
// HOME_LOOK is what the home page uses; pass a different `look` to ProjectMap to override it.
export const HOME_LOOK = {
  base: 'mapbox://styles/mapbox/light-v11', tone: 'dark', planTone: 'muted', area: 'line', pins: 'bold', labels: 'title', accent: '#F5F4F0',
  lightPreset: 'day', limit: 'start', startView: 'north', move: 'north', maxZoom: 22, hide: ['traffic', 'poi', 'transit', 'roads'],
};
const TONES = { natural: [0, 1, 0], muted: [-0.55, 0.9, 0], mono: [-1, 0.85, 0.1], dark: [-0.7, 0.5, 0.15] };
const PLAN_TONES = { original: [0, 1], muted: [-0.5, 0.88], mono: [-1, 0.8] };
const PIN_STYLES = {
  dot: { r: 6, rs: 5, stroke: 1.5, pulse: 14, pulseOp: 0.25, fill: null },
  ring: { r: 7, rs: 6, stroke: 2.2, pulse: 18, pulseOp: 0.12, fill: 'rgba(0,0,0,0.45)' },
  bold: { r: 9, rs: 7, stroke: 2.5, pulse: 24, pulseOp: 0.3, fill: null },
};
const AREA_STYLES = {
  fill: { fill: 0.18, line: 1.6, halo: 0.18, haloW: 7, blur: 3 },
  line: { fill: 0, line: 2.2, halo: 0.25, haloW: 7, blur: 3 },
  glow: { fill: 0.1, line: 2, halo: 0.55, haloW: 16, blur: 7 },
  solid: { fill: 0.36, line: 2.4, halo: 0.1, haloW: 7, blur: 3 },
};
const LABEL_STYLES = {
  caps: { size: [12, 11], transform: 'uppercase', spacing: 0.14 },
  title: { size: [14, 13], transform: 'none', spacing: 0.04 },
  large: { size: [15, 14], transform: 'uppercase', spacing: 0.18 },
};
const setPaint = (map, id, props) => map.getLayer(id) && Object.entries(props).forEach(([k, v]) => map.setPaintProperty(id, k, v));
const setLayout = (map, id, props) => map.getLayer(id) && Object.entries(props).forEach(([k, v]) => map.setLayoutProperty(id, k, v));

function applyLook(map, look) {
  if (!look) return;
  const accent = look.accent ?? CHAMPAGNE;
  const pin = PIN_STYLES[look.pins] ?? PIN_STYLES.dot;
  const area = AREA_STYLES[look.area] ?? AREA_STYLES.fill;
  const text = LABEL_STYLES[look.labels] ?? LABEL_STYLES.caps;
  const [sat, bmax, con] = TONES[look.tone] ?? TONES.natural;
  const [planSat, planBright] = PLAN_TONES[look.planTone] ?? PLAN_TONES.original;

  setPaint(map, 'satellite', { 'raster-saturation': sat, 'raster-brightness-max': bmax, 'raster-contrast': con });
  const dot = (r) => ({ 'circle-color': pin.fill ?? accent, 'circle-radius': r, 'circle-stroke-width': pin.stroke, 'circle-stroke-color': pin.fill ? accent : '#000' });
  setPaint(map, 'dest-pulse', { 'circle-color': accent, 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 8.2, pin.pulseOp, 9, 0], 'circle-radius': pin.pulse });
  setPaint(map, 'dest-dot', dot(pin.r));
  setPaint(map, 'site-pin', dot(pin.rs));
  setPaint(map, 'site-halo', { 'line-color': accent, 'line-opacity': area.halo, 'line-width': area.haloW, 'line-blur': area.blur });
  setPaint(map, 'site-line', { 'line-color': accent, 'line-width': area.line });
  setPaint(map, 'site-fill', { 'fill-color': accent });
  setPaint(map, 'dest-label', { 'text-color': accent });
  setPaint(map, 'site-label', { 'text-color': accent });
  setPaint(map, 'zone-label', { 'text-color': accent });
  setLayout(map, 'zone-label', { 'text-size': text.size[0], 'text-transform': text.transform, 'text-letter-spacing': text.spacing });
  setLayout(map, 'dest-label', { 'text-size': text.size[0], 'text-transform': text.transform, 'text-letter-spacing': text.spacing });
  setLayout(map, 'site-label', { 'text-size': text.size[1], 'text-transform': text.transform, 'text-letter-spacing': text.spacing });
  map.getStyle().layers.filter((l) => l.id.startsWith('plan-')).forEach((l) => setPaint(map, l.id, { 'raster-saturation': planSat, 'raster-brightness-max': planBright }));
}
const fillOpacity = (look) => (AREA_STYLES[look?.area] ?? AREA_STYLES.fill).fill;

// every project that has a location, with its ground footprint
const SITES = PROJECTS.filter((p) => PROJECT_GEO[p.key]).map((p) => {
  const plan = mapPlan(p, PROJECT_GEO[p.key]);
  return { project: p, geo: PROJECT_GEO[p.key], plan, ...footprint(PROJECT_GEO[p.key], plan) };
});
const siteByKey = Object.fromEntries(SITES.map((s) => [s.project.key, s]));

// Phases of each project's interactive master plan as ground shapes. The plan image sits on the map by its
// four corners, so a pixel (x, y) on the image maps to lon/lat by moving along the top and left edges.
const rectOf = ([x, y, w, h]) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const PHASE_DATA = Object.fromEntries(
  SITES.filter((s) => s.plan?.phases?.length).map((s) => {
    const [tl, tr, , bl] = s.corners;
    const { width, height } = s.plan;
    const at = ([x, y]) => {
      const u = x / width;
      const v = y / height;
      return [tl[0] + u * (tr[0] - tl[0]) + v * (bl[0] - tl[0]), tl[1] + u * (tr[1] - tl[1]) + v * (bl[1] - tl[1])];
    };
    const shapes = [];
    const labels = [];
    const bounds = {};
    normalizePhases(s.plan).forEach((ph) => {
      const ring = (ph.polygon ?? rectOf(ph.region)).map(at);
      shapes.push({ type: 'Feature', properties: { id: ph.id, title: ph.title, number: ph.number }, geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] } });
      labels.push({ type: 'Feature', properties: { id: ph.id, number: ph.number }, geometry: { type: 'Point', coordinates: at([ph.pin.x, ph.pin.y]) } });
      const lons = ring.map((c) => c[0]);
      const lats = ring.map((c) => c[1]);
      bounds[ph.id] = [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]];
    });
    return [s.project.key, { shapes, labels, bounds }];
  }),
);

// Clutter that can be switched off on the base map. `ids` matches layer ids of the classic vector styles,
// `config` is the matching switch on the Mapbox Standard style.
const HIDEABLE = {
  traffic: { ids: /traffic/i },
  poi: { ids: /poi/i, config: 'showPointOfInterestLabels' },
  transit: { ids: /transit|rail|ferry|aerialway/i, config: 'showTransitLabels' },
  roads: { ids: /road-label|road-number|road-shield|motorway-shield|road-exit/i, config: 'showRoadLabels' },
};
const OWN_LAYER = /^(dest-|zone-|site-|plan-)/;
const PAD = (b, d) => [[b[0][0] - d, b[0][1] - d], [b[1][0] + d, b[1][1] + d]];
const PROJECT_AREA = unionBounds([...SITES.map((s) => s.bounds), ...DESTINATIONS.map((d) => [d.coords, d.coords])]);

// Where the visitor may pan and zoom. `free` = the whole world. The "projects" areas follow the real sites.
export const LIMITS = {
  free: null,
  egypt: EGYPT_BOUNDS,
  coast: [[24.7, 28.6], [35.0, 31.9]],
  projects_wide: PAD(PROJECT_AREA, 1.5),
  projects_tight: PAD(PROJECT_AREA, 0.5),
};

// "start" limit: the opening view is the furthest out anyone can go. look.startView picks what it frames, look.move
// picks how far people may travel from there: 'egypt' = anywhere inside Egypt, 'fixed' = nowhere at all (until they zoom in).
// Recomputed per screen size; the current camera is kept.
export const START_VIEWS = { north: [[25.0, 28.4], [34.8, 32.0]], egypt: EGYPT_BOUNDS };
// where the visible area may go, per look.move: all of Egypt, or only the top half (Mediterranean coast, Delta, Cairo, Sokhna)
const PAN_BOXES = { egypt: PAD(EGYPT_BOUNDS, 0.4), north: PAD([[24.7, 27.0], [35.0, 31.8]], 0.4) };
const panBox = (look) => PAN_BOXES[look?.move] ?? PAN_BOXES.north;
const mercY = (lat) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
const latOfY = (y) => ((2 * Math.atan(Math.exp(Math.PI * (1 - 2 * y))) - Math.PI / 2) * 180) / Math.PI;
// the part of the screen that is not covered by UI (the camera centres on it)
const visibleSize = (map) => {
  const pad = map.transform.padding;
  const { clientWidth: w, clientHeight: h } = map.getCanvas();
  return { pw: w - pad.left - pad.right, ph: h - pad.top - pad.bottom };
};
// Mapbox only keeps the map CENTRE inside maxBounds, so the screen itself could still show Jordan. Instead the centre box is
// shrunk by half of what is on screen, and recomputed on every zoom, so the visible area never leaves Egypt.
function limitToEgypt(map, box) {
  const [[w0, s0], [e0, n0]] = box;
  const { pw, ph } = visibleSize(map);
  const world = 512 * 2 ** map.getZoom();
  const hx = (pw / 2 / world) * 360;
  const hy = ph / 2 / world;
  const yN = mercY(n0);
  const yS = mercY(s0);
  const yMin = Math.min(yN + hy, (yN + yS) / 2);
  const yMax = Math.max(yS - hy, (yN + yS) / 2);
  const west = Math.min(w0 + hx, (w0 + e0) / 2);
  const east = Math.max(e0 - hx, (w0 + e0) / 2);
  map.setMaxBounds([[west, latOfY(yMax)], [east, latOfY(yMin)]]);
}
// the closest-out zoom at which what is on screen still fits inside Egypt
function egyptCoverZoom(map, box) {
  const [[w0, s0], [e0, n0]] = box;
  const { pw, ph } = visibleSize(map);
  return Math.max(Math.log2((pw * 360) / (512 * (e0 - w0))), Math.log2(ph / (512 * (mercY(s0) - mercY(n0)))));
}
function lockStart(map, padding, look) {
  const center = map.getCenter();
  const zoom = map.getZoom();
  const padBefore = map.getPadding();
  const fixed = look?.move === 'fixed';
  map.setMaxBounds(null);
  map.setMinZoom(0);
  map.fitBounds(START_VIEWS[look?.startView] ?? START_VIEWS.north, { padding, duration: 0 });
  const padded = map.getPadding();
  let start = { center: map.getCenter(), zoom: map.getZoom(), padding: padded };
  if (fixed) {
    map.setMinZoom(start.zoom);
    // the area the visitor actually sees (inside the padding) is the limit: at this zoom nothing can be panned
    const pad = map.transform.padding;
    const { clientWidth: w, clientHeight: h } = map.getCanvas();
    map.setMaxBounds([map.unproject([pad.left, h - pad.bottom]), map.unproject([w - pad.right, pad.top])]);
  } else {
    const z = Math.max(start.zoom, egyptCoverZoom(map, panBox(look)));
    map.setMinZoom(z);
    map.jumpTo({ center: start.center, zoom: z });
    limitToEgypt(map, panBox(look));
    start = { center: map.getCenter(), zoom: map.getZoom(), padding: padded };
  }
  map.jumpTo({ center, zoom, padding: padBefore }); // keep the padding too, or the view jumps
  return start;
}

// Hidden layers are remembered so switching an option off again restores only what we hid.
function applyView(map, look, hidden, padding) {
  if (!look) return;
  const hide = look.hide ?? [];
  Object.entries(HIDEABLE).forEach(([key, def]) => {
    const off = hide.includes(key);
    if (def.config) {
      try { map.setConfigProperty('basemap', def.config, !off); } catch { /* not the Standard style */ }
    }
    map.getStyle().layers.forEach((l) => {
      if (OWN_LAYER.test(l.id) || !def.ids.test(l.id)) return;
      if (off) { map.setLayoutProperty(l.id, 'visibility', 'none'); hidden.add(l.id); }
      else if (hidden.has(l.id)) { map.setLayoutProperty(l.id, 'visibility', 'visible'); hidden.delete(l.id); }
    });
  });
  if (look.lightPreset) {
    try { map.setConfigProperty('basemap', 'lightPreset', look.lightPreset); } catch { /* not the Standard style */ }
  }
  map.setMaxZoom(look.maxZoom ?? 22);
  if (look.limit === 'start') return lockStart(map, padding, look);
  map.setMinZoom(look.minZoom ?? 0);
  map.setMaxBounds(LIMITS[look.limit] ?? null);
}

const points = (features) => ({ type: 'FeatureCollection', features });
// A destination with a drawn zone shows that highlighted area instead of a dot.
const zoned = DESTINATIONS.filter((d) => DESTINATION_ZONES[d.id]?.ring?.length >= 3);
const centroid = (ring) => [ring.reduce((a, c) => a + c[0], 0) / ring.length, ring.reduce((a, c) => a + c[1], 0) / ring.length];
const ZONE_DATA = points(
  zoned.map((d) => {
    const z = { ...ZONE_PRESETS.dark, ...DESTINATION_ZONES[d.id] };
    return { type: 'Feature', properties: { id: d.id, name: d.name, color: z.color, opacity: z.opacity, line: z.line, width: z.width }, geometry: { type: 'Polygon', coordinates: [[...z.ring, z.ring[0]]] } };
  }),
);
const ZONE_LABELS = points(
  zoned.map((d) => ({ type: 'Feature', properties: { id: d.id, name: d.name, below: d.label === 'bottom' }, geometry: { type: 'Point', coordinates: centroid(DESTINATION_ZONES[d.id].ring) } })),
);
const DEST_DATA = points(
  DESTINATIONS.filter((d) => !zoned.includes(d)).map((d) => ({ type: 'Feature', properties: { id: d.id, name: d.name }, geometry: { type: 'Point', coordinates: d.coords } })),
);
const SITE_DATA = points(
  SITES.map((s) => ({
    type: 'Feature',
    properties: { key: s.project.key, name: s.project.name, note: s.geo.verified ? '' : '\nIndicative location' },
    geometry: { type: 'Polygon', coordinates: [s.ring] },
  })),
);
const PIN_DATA = points(
  SITES.map((s, i) => ({
    type: 'Feature',
    properties: { key: s.project.key, order: i, name: s.project.name, indicative: !s.geo.verified },
    geometry: { type: 'Point', coordinates: s.geo.center },
  })),
);

// Map of every destination and project. Camera state comes from the page: `zoomed` is a destination
// id (or null for all of Egypt) and `focus` a project key (or null). Clicks are reported back up.
// `inset` ({ right, bottom }, px) reserves room for UI floating over the map, so the camera centres on what is left.
const padBy = (p, inset) => {
  const o = typeof p === 'number' ? { top: p, bottom: p, left: p, right: p } : p;
  return { ...o, right: o.right + (inset?.right ?? 0), bottom: o.bottom + (inset?.bottom ?? 0) };
};

export default function ProjectMap({ zoomed, focus, phase = null, look = HOME_LOOK, cooperative = true, inset, onSelectDestination, onSelectProject, onSelectPhase }) {
  const box = useRef(null);
  const mapRef = useRef(null);
  const [ready, setReady] = useState(false);
  const loadedPlans = useRef(new Set());
  const hiddenRef = useRef(new Set());
  const firstFit = useRef(true);
  const flying = useRef(false); // while flying back out to the start view, the pan limits are lifted so the camera does not get dragged toward the middle of Egypt
  const insetRef = useRef(inset);
  insetRef.current = inset;
  const callbacks = useRef({});
  const focusRef = useRef(focus);
  focusRef.current = focus;
  const zoomedRef = useRef(zoomed);
  zoomedRef.current = zoomed;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  callbacks.current = { onSelectDestination, onSelectProject, onSelectPhase };
  const lookRef = useRef(look);
  lookRef.current = look;

  useEffect(() => {
    if (!box.current) return; // no token: the container is not rendered, so there is nothing to mount on
    const map = new mapboxgl.Map({
      container: box.current,
      style: look?.base || STYLE,
      bounds: EGYPT_BOUNDS,
      fitBoundsOptions: { padding: 20 },
      cooperativeGestures: cooperative, // embedded: the page keeps scrolling and Ctrl + scroll (two fingers on touch) zooms; full-screen map page: zoom freely
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: true,
    });
    mapRef.current = map;
    if (import.meta.env.DEV) window.__gdMap = map; // dev only: lets tests and the console reach the map
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'bottom-right');
    map.touchZoomRotate.disableRotation();

    map.on('load', () => {
      map.addSource('destinations', { type: 'geojson', data: DEST_DATA });
      map.addSource('zones', { type: 'geojson', data: ZONE_DATA });
      map.addSource('zone-labels', { type: 'geojson', data: ZONE_LABELS });
      map.addSource('sites', { type: 'geojson', data: SITE_DATA });
      map.addSource('pins', { type: 'geojson', data: PIN_DATA });
      map.addSource('phases', { type: 'geojson', data: points([]), promoteId: 'id' });
      map.addSource('phase-labels', { type: 'geojson', data: points([]) });

      const label = (field, size) => ({
        'text-field': field,
        'text-font': FONT,
        'text-size': size,
        'text-letter-spacing': 0.14,
        'text-transform': 'uppercase',
        'text-offset': [0, -1.2],
        'text-anchor': 'bottom',
        'text-allow-overlap': true,
      });
      const halo = { 'text-color': CHAMPAGNE, 'text-halo-color': 'rgba(0,0,0,0.85)', 'text-halo-width': 1.6 };
      const dot = { 'circle-color': CHAMPAGNE, 'circle-radius': 6, 'circle-stroke-color': '#000', 'circle-stroke-width': 1.5 };

      // Zoom story: country view = one clean dot per destination; zoom in = the destination dots fade out and each project
      // gets its own pin + name; zoom right in to the site = the pins fade out again (the master plan is on the ground).
      const fadeOut = (from, to) => ['interpolate', ['linear'], ['zoom'], from, 1, to, 0];
      const fadeIn = (from, to) => ['interpolate', ['linear'], ['zoom'], from, 0, to, 1];
      const between = (inA, inB, outA, outB) => ['interpolate', ['linear'], ['zoom'], inA, 0, inB, 1, outA, 1, outB, 0];
      const Z = { destOut: [8.2, 9], siteIn: [8.4, 9.2], siteOut: [14.6, 15.6] };

      // destinations: visible from the country view until you are zoomed into one
      map.addLayer({ id: 'dest-pulse', type: 'circle', source: 'destinations', layout: { visibility: 'none' }, maxzoom: Z.destOut[1], paint: { 'circle-color': CHAMPAGNE, 'circle-opacity': 0.25, 'circle-radius': 14 } });
      map.addLayer({ id: 'dest-dot', type: 'circle', source: 'destinations', layout: { visibility: 'none' }, maxzoom: Z.destOut[1], paint: { ...dot, 'circle-opacity': fadeOut(...Z.destOut), 'circle-stroke-opacity': fadeOut(...Z.destOut) } });
      map.addLayer({ id: 'dest-label', type: 'symbol', source: 'destinations', maxzoom: Z.destOut[1], layout: { ...label(['get', 'name'], 12), 'text-anchor': 'center', 'text-offset': [0, 0], 'text-allow-overlap': false }, paint: { ...halo, 'text-opacity': fadeOut(...Z.destOut), 'text-halo-width': 1.6 } });

      // destination zones: a drawn area (instead of a dot) that fades out as you zoom in to the projects inside it
      const zoneFade = (v) => ['interpolate', ['linear'], ['zoom'], Z.destOut[0], v, Z.destOut[1], 0];
      map.addLayer({ id: 'zone-fill', type: 'fill', source: 'zones', maxzoom: Z.destOut[1], paint: { 'fill-color': ['get', 'color'], 'fill-opacity': zoneFade(['get', 'opacity']) } });
      map.addLayer({ id: 'zone-line', type: 'line', source: 'zones', maxzoom: Z.destOut[1], paint: { 'line-color': ['get', 'line'], 'line-width': ['get', 'width'], 'line-opacity': zoneFade(1) } });
      map.addLayer({ id: 'zone-label', type: 'symbol', source: 'zone-labels', maxzoom: Z.destOut[1], layout: { ...label(['get', 'name'], 12), 'text-anchor': ['case', ['get', 'below'], 'top', 'center'], 'text-offset': ['case', ['get', 'below'], ['literal', [0, 1.2]], ['literal', [0, 0]]], 'text-allow-overlap': false }, paint: { ...halo, 'text-opacity': zoneFade(1) } });

      // project sites: highlighted master-plan area + pin
      map.addLayer({ id: 'site-halo', type: 'line', source: 'sites', minzoom: 7, paint: { 'line-color': CHAMPAGNE, 'line-opacity': 0.18, 'line-width': 7, 'line-blur': 3 } });
      map.addLayer({ id: 'site-fill', type: 'fill', source: 'sites', minzoom: 7, paint: { 'fill-color': CHAMPAGNE, 'fill-opacity': 0.18 } });
      map.addLayer({ id: 'site-line', type: 'line', source: 'sites', minzoom: 7, paint: { 'line-color': CHAMPAGNE, 'line-width': 1.6 } });
      map.addLayer({ id: 'site-pin', type: 'circle', source: 'pins', minzoom: Z.siteIn[0], maxzoom: Z.siteOut[1], paint: { ...dot, 'circle-radius': 5, 'circle-opacity': between(...Z.siteIn, ...Z.siteOut), 'circle-stroke-opacity': between(...Z.siteIn, ...Z.siteOut) } });
      map.addLayer({ id: 'site-label', type: 'symbol', source: 'pins', minzoom: Z.siteIn[0], maxzoom: Z.siteOut[1], layout: {
          ...label(['get', 'name'], 11),
          // neighbouring projects must not draw their names on top of each other: try each side of the pin
          'text-allow-overlap': false,
          'text-variable-anchor': ['bottom', 'top', 'right', 'left'],
          'text-radial-offset': 0.9,
          'symbol-sort-key': ['get', 'order'],
        },
        paint: { ...halo, 'text-opacity': between(...Z.siteIn, ...Z.siteOut) },
      });

      // master-plan phases of the focused project: outlined areas you can click, numbered
      map.addLayer({ id: 'phase-fill', type: 'fill', source: 'phases', paint: { 'fill-color': '#0a0a0a', 'fill-opacity': 0.05, 'fill-opacity-transition': { duration: 500 } } });
      map.addLayer({ id: 'phase-line', type: 'line', source: 'phases', paint: { 'line-color': '#0a0a0a', 'line-width': 1.5, 'line-opacity': 0.55, 'line-opacity-transition': { duration: 500 } } });
      map.addLayer({
        id: 'phase-num',
        type: 'symbol',
        source: 'phase-labels',
        layout: { 'text-field': ['get', 'number'], 'text-font': FONT, 'text-size': 13, 'text-allow-overlap': true },
        paint: { 'text-color': '#0a0a0a', 'text-halo-color': 'rgba(255,255,255,0.95)', 'text-halo-width': 2 },
      });
      let hovered = null;
      const setHover = (id) => {
        if (hovered === id) return;
        if (hovered !== null) map.setFeatureState({ source: 'phases', id: hovered }, { hover: false });
        hovered = id;
        if (id !== null) map.setFeatureState({ source: 'phases', id }, { hover: true });
      };
      map.on('mousemove', 'phase-fill', (e) => {
        map.getCanvas().style.cursor = 'pointer';
        setHover(e.features[0]?.properties?.id ?? null);
      });
      map.on('mouseleave', 'phase-fill', () => {
        map.getCanvas().style.cursor = '';
        setHover(null);
      });
      map.on('click', 'phase-fill', (e) => callbacks.current.onSelectPhase?.(e.features[0].properties.id));
      // a click that lands on a phase belongs to the phase, not to the project underneath
      const onPhase = (point) => focusRef.current && map.queryRenderedFeatures(point, { layers: ['phase-fill'] }).length > 0;

      // hover tip: tells the visitor the point is clickable (and whether the location is only indicative)
      const tip = new mapboxgl.Popup({ closeButton: false, closeOnClick: false, offset: 16, className: 'gd-tip', maxWidth: '240px' });
      const showTip = (e) => {
        const f = e.features[0];
        if (!f || f.geometry.type !== 'Point') return;
        const el = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = f.properties.name;
        const sub = document.createElement('span');
        sub.textContent = f.properties.id ? 'Click to explore' : f.properties.indicative === true || f.properties.indicative === 'true' ? 'Click to open · indicative location' : 'Click to open';
        el.append(name, sub);
        tip.setLngLat(f.geometry.coordinates).setDOMContent(el).addTo(map);
      };
      const hit = (layer, handler) => {
        map.on('click', layer, (e) => !onPhase(e.point) && handler(e.features[0].properties));
        map.on('mouseenter', layer, (e) => { map.getCanvas().style.cursor = 'pointer'; showTip(e); });
        map.on('mousemove', layer, showTip);
        map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = ''; tip.remove(); });
      };
      ['zone-fill', 'zone-label'].forEach((l) => hit(l, (p) => callbacks.current.onSelectDestination(p.id)));
      hit('dest-dot', (p) => callbacks.current.onSelectDestination(p.id));
      hit('dest-label', (p) => callbacks.current.onSelectDestination(p.id));
      ['site-fill', 'site-pin', 'site-label'].forEach((l) => hit(l, (p) => callbacks.current.onSelectProject(p.key)));

      applyLook(map, lookRef.current);
      applyView(map, lookRef.current, hiddenRef.current, padBy(20, insetRef.current));
      const relock = () => lookRef.current?.limit === 'start' && lockStart(map, padBy(20, insetRef.current), lookRef.current);
      map.on('zoom', () => !flying.current && lookRef.current?.limit === 'start' && lookRef.current.move !== 'fixed' && limitToEgypt(map, panBox(lookRef.current)));
      map.on('resize', () => (map.isMoving() ? map.once('moveend', relock) : relock()));
      setReady(true);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      loadedPlans.current.clear();
      hiddenRef.current.clear();
    };
  }, []);

  // camera
  const target = useMemo(() => {
    const phaseBounds = focus && phase ? PHASE_DATA[focus]?.bounds[phase] : null;
    if (phaseBounds) return { bounds: phaseBounds, options: { padding: padBy({ top: 130, bottom: 40, left: 40, right: 40 }, inset), maxZoom: 19 } };
    if (focus) return { bounds: siteByKey[focus].bounds, options: { padding: padBy({ top: 130, bottom: 40, left: 40, right: 40 }, inset), maxZoom: 18 } };
    if (zoomed) {
      const list = SITES.filter((s) => s.project.destination === zoomed).map((s) => s.bounds);
      if (list.length) return { bounds: unionBounds(list), options: { padding: padBy(30, inset), maxZoom: 16 } };
      const d = DESTINATIONS.find((x) => x.id === zoomed);
      return { bounds: [[d.coords[0] - 0.08, d.coords[1] - 0.06], [d.coords[0] + 0.08, d.coords[1] + 0.06]], options: { padding: padBy(40, inset) } };
    }
    return { bounds: LIMITS[look?.limit] ?? EGYPT_BOUNDS, options: { padding: padBy(20, inset) } };
  }, [zoomed, focus, phase, inset?.right, inset?.bottom, look?.limit, look?.startView, look?.move]);

  // The pan limits shrink toward the middle of Egypt as the zoom drops, which bends any flight (zooming out starts from a
  // point in Egypt, zooming in lands off target). So the limits are lifted for the flight and put back when it lands.
  const liftLimits = () => {
    const map = mapRef.current;
    if (lookRef.current?.limit !== 'start' || lookRef.current.move === 'fixed') return;
    flying.current = true;
    map.setMaxBounds(null);
    map.once('moveend', () => {
      flying.current = false;
      limitToEgypt(map, panBox(lookRef.current));
    });
  };

  useEffect(() => {
    if (!ready) return;
    // the start view depends on the screen and on the room the UI takes, so measure it again before flying
    // opening a project or phase just flies there from where the map is; only the overview re-measures the start view
    if (lookRef.current?.limit === 'start' && !focus && !zoomed) {
      const before = { center: mapRef.current.getCenter(), zoom: mapRef.current.getZoom() };
      const start = lockStart(mapRef.current, padBy(20, inset), lookRef.current);
      // the overview is exactly the locked view, so it can never sit closer in than the furthest-out zoom
      if (firstFit.current) mapRef.current.jumpTo(start);
      else {
        // measuring the start view clamps the camera into Egypt's middle; put it back where the visitor was, then fly out
        mapRef.current.setMaxBounds(null);
        mapRef.current.jumpTo(before);
        liftLimits();
        mapRef.current.flyTo({ ...start, duration: FLY_MS, essential: true });
      }
      firstFit.current = false;
      return;
    }
    liftLimits();
    mapRef.current.fitBounds(target.bounds, { ...target.options, duration: FLY_MS, essential: true });
  }, [ready, target]);

  // master plan images: loaded the first time their destination is opened, shown for every project of
  // the open destination (and for the focused project)
  useEffect(() => {
    if (!ready) return;
    const map = mapRef.current;
    const planShown = (s) => s.project.destination === zoomedRef.current || s.project.key === focusRef.current;
    SITES.filter((s) => s.plan && (s.project.destination === zoomed || s.project.key === focus)).forEach((s) => {
      const id = `plan-${s.project.key}`;
      if (loadedPlans.current.has(id)) return;
      loadedPlans.current.add(id);
      const addPlan = (url) => {
        if (mapRef.current !== map) return; // the map was torn down while the image was being prepared
        map.addSource(id, { type: 'image', url, coordinates: s.corners });
        map.addLayer(
          {
            id,
            type: 'raster',
            source: id,
            paint: { 'raster-opacity': planShown(s) ? 1 : 0,'raster-opacity-transition': { duration: 1000 }, 'raster-fade-duration': 0, 'raster-resampling': 'linear' },
          },
          'site-halo', // under the highlight and the labels
        );
        applyLook(map, lookRef.current);
      };
      // with a drawn boundary, only the land inside it is shown
      if (hasBoundary(s.geo)) clippedPlanUrl(s.geo, s.plan).then(addPlan, () => addPlan(s.plan.image));
      else addPlan(s.plan.image);
    });
    const shown = SITES.filter((s) => s.plan && planShown(s));
    shown.forEach((s) => map.getLayer(`plan-${s.project.key}`) && map.setPaintProperty(`plan-${s.project.key}`, 'raster-opacity', 1));
    SITES.filter((s) => s.plan && !planShown(s)).forEach((s) => map.getLayer(`plan-${s.project.key}`) && map.setPaintProperty(`plan-${s.project.key}`, 'raster-opacity', 0));
    map.setPaintProperty('site-fill', 'fill-opacity', ['case', ['in', ['get', 'key'], ['literal', shown.map((s) => s.project.key)]], 0, fillOpacity(lookRef.current)]);
  }, [ready, zoomed, focus]);

  // phases: shown only for the focused project; the picked one is solid and filled, the rest stay faint
  useEffect(() => {
    if (!ready) return;
    const map = mapRef.current;
    const data = focus ? PHASE_DATA[focus] : null;
    map.getSource('phases')?.setData(points(data?.shapes ?? []));
    map.getSource('phase-labels')?.setData(points(data?.labels ?? []));
    const on = ['==', ['get', 'id'], phase ?? ''];
    const hover = ['boolean', ['feature-state', 'hover'], false];
    map.setPaintProperty('phase-fill', 'fill-opacity', ['case', on, 0.1, hover, 0.14, phase ? 0.02 : 0.05]);
    map.setPaintProperty('phase-line', 'line-opacity', ['case', on, 1, phase ? 0.3 : 0.55]);
    map.setPaintProperty('phase-line', 'line-width', ['case', on, 3, 1.5]);
  }, [ready, focus, phase]);

  // live look changes (style picker only)
  useEffect(() => {
    if (!ready) return;
    const map = mapRef.current;
    applyLook(map, look);
    applyView(map, look, hiddenRef.current, padBy(20, insetRef.current));
    const shown = SITES.filter((x) => x.plan && (x.project.destination === zoomedRef.current || x.project.key === focusRef.current)).map((x) => x.project.key);
    map.setPaintProperty('site-fill', 'fill-opacity', ['case', ['in', ['get', 'key'], ['literal', shown]], 0, fillOpacity(look)]);
  }, [ready, look]);

  if (!mapboxgl.accessToken) {
    return <div className="grid h-full place-items-center text-sm text-muted">Set VITE_MAPBOX_TOKEN in .env to show the map.</div>;
  }
  return <div ref={box} className="h-full w-full" />;
}
