import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { DESTINATIONS } from '../../data/projects.js';
import { DESTINATION_ZONES, ZONE_PRESETS } from '../../data/destinationZones.js';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

// DEV ONLY: draw the highlighted area of each destination and choose how it looks. Save writes src/data/destinationZones.js.
// Click the map while "Draw" is on to add corners; drag a corner to move it; double-click a corner to delete it.
const clone = (o) => JSON.parse(JSON.stringify(o));
const featureOf = (id, z) => ({
  type: 'Feature',
  properties: { id, color: z.color, opacity: z.opacity, line: z.line, width: z.width },
  geometry: z.ring.length >= 3 ? { type: 'Polygon', coordinates: [[...z.ring, z.ring[0]]] } : { type: 'LineString', coordinates: z.ring },
});

const toCollection = (zones) => ({ type: 'FeatureCollection', features: Object.entries(zones).filter(([, z]) => z.ring?.length >= 2).map(([id, z]) => featureOf(id, { ...ZONE_PRESETS.dark, ...z })) });

export default function ZoneEditor() {
  const box = useRef(null);
  const mapRef = useRef(null);
  const markers = useRef([]);
  const [ready, setReady] = useState(false);
  const [zones, setZones] = useState(() => clone(DESTINATION_ZONES));
  const [dest, setDest] = useState(DESTINATIONS.find((d) => d.id === 'cairo')?.id ?? DESTINATIONS[0].id);
  const [drawing, setDrawing] = useState(true);
  const [status, setStatus] = useState('');
  const zonesRef = useRef(zones);
  zonesRef.current = zones;
  const drawRef = useRef(drawing);
  drawRef.current = drawing;
  const destRef = useRef(dest);
  destRef.current = dest;

  const zone = zones[dest] ?? { ring: [], ...ZONE_PRESETS.dark };
  const update = (patch) => setZones((all) => ({ ...all, [dest]: { ring: [], ...ZONE_PRESETS.dark, ...all[dest], ...patch } }));

  useEffect(() => {
    if (!box.current) return;
    const map = new mapboxgl.Map({ container: box.current, style: 'mapbox://styles/mapbox/light-v11', bounds: [[24.7, 27], [35, 31.8]], dragRotate: false });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'bottom-right');
    map.doubleClickZoom.disable();
    map.on('load', () => {
      map.addSource('zones', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'zone-fill', type: 'fill', source: 'zones', filter: ['==', '$type', 'Polygon'], paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['get', 'opacity'] } });
      map.addLayer({ id: 'zone-line', type: 'line', source: 'zones', paint: { 'line-color': ['get', 'line'], 'line-width': ['get', 'width'] } });
      map.on('click', (e) => {
        if (!drawRef.current) return;
        const id = destRef.current;
        setZones((all) => ({ ...all, [id]: { ...ZONE_PRESETS.dark, ...all[id], ring: [...(all[id]?.ring ?? []), [e.lngLat.lng, e.lngLat.lat]] } }));
      });
      setReady(true);
    });
    return () => map.remove();
  }, []);

  // keep the map in step with the edited zones, and rebuild the draggable corners of the selected one
  useEffect(() => {
    if (!ready) return;
    const map = mapRef.current;
    map.getSource('zones').setData(toCollection(zones));
    markers.current.forEach((m) => m.remove());
    markers.current = (zones[dest]?.ring ?? []).map((c, i) => {
      const el = document.createElement('div');
      el.style.cssText = 'width:14px;height:14px;border-radius:50%;background:#ffd166;border:2px solid #000;cursor:grab';
      const m = new mapboxgl.Marker({ element: el, draggable: true }).setLngLat(c).addTo(map);
      // while dragging, only the map shape is redrawn (rebuilding the corners would drop the drag); the state is set on release
      const moved = () => {
        const { lng, lat } = m.getLngLat();
        return { ...zonesRef.current, [dest]: { ...zonesRef.current[dest], ring: zonesRef.current[dest].ring.map((q, k) => (k === i ? [lng, lat] : q)) } };
      };
      m.on('drag', () => map.getSource('zones').setData(toCollection(moved())));
      m.on('dragend', () => setZones(moved()));
      el.addEventListener('dblclick', (ev) => {
        ev.stopPropagation();
        setZones((all) => ({ ...all, [dest]: { ...all[dest], ring: all[dest].ring.filter((_, k) => k !== i) } }));
      });
      return m;
    });
  }, [ready, zones, dest]);

  const flyTo = (id) => {
    setDest(id);
    const ring = zones[id]?.ring;
    const d = DESTINATIONS.find((x) => x.id === id);
    if (ring?.length) {
      const lons = ring.map((c) => c[0]);
      const lats = ring.map((c) => c[1]);
      mapRef.current.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], { padding: 120, maxZoom: 12 });
    } else mapRef.current.flyTo({ center: d.coords, zoom: 9.5 });
  };

  const save = async () => {
    const clean = Object.fromEntries(Object.entries(zones).filter(([, z]) => z.ring?.length >= 3).map(([id, z]) => [id, { ...ZONE_PRESETS.dark, ...z, ring: z.ring.map((c) => c.map((n) => +n.toFixed(5))) }]));
    try {
      const r = await fetch('/__dev/save-zones', { method: 'POST', body: JSON.stringify(clean) });
      setStatus(r.ok ? 'Saved. The Home map now shows these zones instead of the dots.' : 'Save failed.');
    } catch {
      setStatus('Save failed.');
    }
  };

  const field = 'w-full bg-black border border-white/20 px-2 py-1.5 text-white outline-none';
  const label = 'block text-[11px] tracking-[0.2em] uppercase text-white/60 mb-1.5 mt-5';
  const count = zone.ring?.length ?? 0;
  if (!mapboxgl.accessToken) return <div className="p-10 text-white">Set VITE_MAPBOX_TOKEN in .env.</div>;

  return (
    <div className="fixed inset-0 bg-black text-white flex flex-col md:flex-row">
      <div ref={box} className="flex-1 min-h-[50vh]" />
      <aside className="w-full md:w-[340px] overflow-y-auto border-l border-white/15 p-6 text-[13px]">
        <h1 className="text-[20px] tracking-tight">Destination zones</h1>
        <p className="mt-2 text-white/60 leading-relaxed">Draw the area a destination covers. Visitors see it highlighted instead of the dot, and click it to open the destination.</p>

        <span className={label}>Destination</span>
        <select className={field} value={dest} onChange={(e) => flyTo(e.target.value)}>
          {DESTINATIONS.map((d) => <option key={d.id} value={d.id}>{d.name}{zones[d.id]?.ring?.length >= 3 ? ' ✓' : ''}</option>)}
        </select>

        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => setDrawing((v) => !v)} className={`flex-1 px-3 py-2 border ${drawing ? 'border-[#ffd166] text-[#ffd166]' : 'border-white/25'}`}>{drawing ? 'Drawing: click the map' : 'Draw'}</button>
          <button type="button" disabled={!count} onClick={() => update({ ring: zone.ring.slice(0, -1) })} className="px-3 py-2 border border-white/25 disabled:opacity-30">Undo</button>
          <button type="button" disabled={!count} onClick={() => update({ ring: [] })} className="px-3 py-2 border border-white/25 disabled:opacity-30">Clear</button>
        </div>
        <p className="mt-2 text-white/50">{count} corners{count < 3 ? ' (need at least 3)' : ''}. Drag a corner to move it, double-click to delete it.</p>

        <span className={label}>Look</span>
        <div className="grid grid-cols-4 gap-2">
          {Object.entries(ZONE_PRESETS).map(([k, v]) => (
            <button key={k} type="button" onClick={() => update(v)} className="border border-white/25 px-2 py-2 capitalize hover:border-white">{k}</button>
          ))}
        </div>

        <span className={label}>Fill colour</span>
        <input type="color" value={zone.color} onChange={(e) => update({ color: e.target.value })} className="w-full h-9 bg-black" />
        <span className={label}>Fill strength: {Math.round(zone.opacity * 100)}%</span>
        <input type="range" min="0" max="1" step="0.05" value={zone.opacity} onChange={(e) => update({ opacity: +e.target.value })} className="w-full" />
        <span className={label}>Outline colour</span>
        <input type="color" value={zone.line} onChange={(e) => update({ line: e.target.value })} className="w-full h-9 bg-black" />
        <span className={label}>Outline thickness: {zone.width}px</span>
        <input type="range" min="0" max="6" step="0.5" value={zone.width} onChange={(e) => update({ width: +e.target.value })} className="w-full" />

        <button type="button" onClick={save} className="mt-8 w-full bg-white text-black px-4 py-3 font-semibold">Save zones</button>
        {status && <p className="mt-3 text-white/70">{status}</p>}
      </aside>
    </div>
  );
}
