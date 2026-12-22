import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bookmark, ChevronDown, ChevronUp, Compass, Crosshair, Layers, MapPin, Minus, Plus, Search, X } from "lucide-react";
import { mapPlaces, type MapPlace } from "../config/mapPlaces";

type Point = { x: number; y: number };
type View = Point & { zoom: number };
const TILE = 256;
const MAX_LAT = 85.05112878;
const FAVORITES_KEY = "birthday-maps-favorites";
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const wrap = (n: number) => ((n % 1) + 1) % 1;

function project(lat: number, lon: number): Point {
  const rad = clamp(lat, -MAX_LAT, MAX_LAT) * Math.PI / 180;
  return { x: wrap((lon + 180) / 360), y: (1 - Math.asinh(Math.tan(rad)) / Math.PI) / 2 };
}
function unproject(p: Point) {
  return { lon: wrap(p.x) * 360 - 180, lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * clamp(p.y, 0, 1)))) * 180 / Math.PI };
}
function readFavorites(): MapPlace[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]");
    return Array.isArray(data) ? data.filter((p): p is MapPlace => p && typeof p.id === "string" &&
      typeof p.name === "string" && typeof p.subtitle === "string" && Number.isFinite(p.lat) && Number.isFinite(p.lon)) : [];
  } catch { return []; }
}

export default function MapsApp() {
  const initial = { ...project(51.5074, -0.1278), zoom: 13 };
  const [view, setViewState] = useState<View>(initial);
  const viewRef = useRef(view);
  const [size, setSize] = useState({ width: 360, height: 600 });
  const mapRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const start = useRef<Point | null>(null);
  const moved = useRef(false);
  const pinchDistance = useRef(0);
  const wheelTime = useRef(0);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MapPlace | null>(null);
  const [favorites, setFavorites] = useState(readFavorites);
  const [style, setStyle] = useState<"standard" | "muted">("standard");
  const [layersOpen, setLayersOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [tileError, setTileError] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const setView = useCallback((next: View) => {
    const safe = { x: wrap(next.x), y: clamp(next.y, 0, 1), zoom: clamp(Math.round(next.zoom), 2, 18) };
    viewRef.current = safe;
    setViewState(safe);
  }, []);
  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); } catch { /* Storage may be unavailable. */ }
  }, [favorites]);

  const zoomAt = useCallback((delta: number, at?: Point) => {
    const el = mapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = at ? { x: at.x - rect.left - rect.width / 2, y: at.y - rect.top - rect.height / 2 } : { x: 0, y: 0 };
    const old = viewRef.current;
    const zoom = clamp(old.zoom + delta, 2, 18);
    const oldWorld = TILE * 2 ** old.zoom, world = TILE * 2 ** zoom;
    setView({ x: old.x + p.x / oldWorld - p.x / world, y: old.y + p.y / oldWorld - p.y / world, zoom });
  }, [setView]);
  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      if (Date.now() - wheelTime.current < 140) return;
      wheelTime.current = Date.now();
      zoomAt(event.deltaY < 0 ? 1 : -1, { x: event.clientX, y: event.clientY });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoomAt]);

  const tiles = useMemo(() => {
    const n = 2 ** view.zoom, world = TILE * n;
    const left = view.x * world - size.width / 2, top = view.y * world - size.height / 2;
    const result: { key: string; url: string; left: number; top: number }[] = [];
    for (let y = Math.floor(top / TILE); y <= Math.floor((top + size.height) / TILE); y++) {
      if (y < 0 || y >= n) continue;
      for (let x = Math.floor(left / TILE); x <= Math.floor((left + size.width) / TILE); x++) {
        const wrappedX = ((x % n) + n) % n;
        result.push({ key: view.zoom + "/" + x + "/" + y, url: "https://tile.openstreetmap.org/" + view.zoom + "/" + wrappedX + "/" + y + ".png",
          left: x * TILE - left, top: y * TILE - top });
      }
    }
    return result;
  }, [view, size]);

  const selectPlace = (place: MapPlace) => {
    setSelected(place); setExpanded(true); setQuery(""); setLayersOpen(false);
    setView({ ...project(place.lat, place.lon), zoom: 15 });
  };
  const dropPin = (client: Point) => {
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const v = viewRef.current, world = TILE * 2 ** v.zoom;
    const coords = unproject({ x: v.x + (client.x - rect.left - rect.width / 2) / world,
      y: v.y + (client.y - rect.top - rect.height / 2) / world });
    setSelected({ id: "pin:" + coords.lat.toFixed(5) + "," + coords.lon.toFixed(5), name: "Dropped Pin",
      subtitle: coords.lat.toFixed(5) + ", " + coords.lon.toFixed(5), ...coords });
    setExpanded(true); setQuery("");
  };
  const pinPosition = selected ? (() => {
    const p = project(selected.lat, selected.lon), world = TILE * 2 ** view.zoom;
    let dx = p.x - view.x;
    if (dx > .5) dx--; if (dx < -.5) dx++;
    return { left: size.width / 2 + dx * world, top: size.height / 2 + (p.y - view.y) * world };
  })() : null;
  const toggleFavorite = (place: MapPlace) => setFavorites((old) =>
    old.some((p) => p.id === place.id) ? old.filter((p) => p.id !== place.id) : [...old, place]);
  const locate = () => {
    if (!navigator.geolocation) { setNotice("Location is unavailable on this device."); return; }
    setNotice("Finding your location…");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setView({ ...project(coords.latitude, coords.longitude), zoom: 15 });
      setSelected(null); setExpanded(false); setNotice("");
    }, () => setNotice("Location access was unavailable. You can still explore the map."), { timeout: 10000 });
  };
  const results = query.trim() ? mapPlaces.filter((p) =>
    (p.name + " " + p.subtitle).toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8) : [];

  return <section className="maps-app" aria-label="Maps">
    <div className={"map-canvas " + (style === "muted" ? "map-muted" : "")} ref={mapRef} tabIndex={0}
      role="region" aria-label="Interactive map"
      onKeyDown={(e) => {
        const v = viewRef.current, world = TILE * 2 ** v.zoom, step = 70 / world;
        if (e.key === "+" || e.key === "=") zoomAt(1);
        else if (e.key === "-") zoomAt(-1);
        else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
          setView({ ...v, x: v.x + (e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0),
            y: v.y + (e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0) });
        } else return;
        e.preventDefault();
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        const p = { x: e.clientX, y: e.clientY };
        pointers.current.set(e.pointerId, p);
        if (pointers.current.size === 1) { start.current = p; moved.current = false; }
        else { moved.current = true; pinchDistance.current = 0; }
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const old = pointers.current.get(e.pointerId);
        if (!old) return;
        const p = { x: e.clientX, y: e.clientY };
        pointers.current.set(e.pointerId, p);
        if (pointers.current.size >= 2) {
          const [a, b] = [...pointers.current.values()];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (!pinchDistance.current) pinchDistance.current = distance;
          const ratio = distance / pinchDistance.current;
          if (ratio > 1.4 || ratio < .7) {
            zoomAt(ratio > 1 ? 1 : -1, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
            pinchDistance.current = distance;
          }
          moved.current = true;
        } else {
          if (start.current && Math.hypot(p.x - start.current.x, p.y - start.current.y) > 5) moved.current = true;
          if (moved.current) {
            const v = viewRef.current, world = TILE * 2 ** v.zoom;
            setView({ ...v, x: v.x - (p.x - old.x) / world, y: v.y - (p.y - old.y) / world });
          }
        }
      }}
      onPointerUp={(e) => {
        if (!pointers.current.has(e.pointerId)) return;
        pointers.current.delete(e.pointerId);
        if (!pointers.current.size && !moved.current) dropPin({ x: e.clientX, y: e.clientY });
        start.current = null;
      }}
      onPointerCancel={(e) => { pointers.current.delete(e.pointerId); start.current = null; }}>
      {tiles.map((tile) => <img key={tile.key} className="map-tile" src={tile.url} alt="" draggable={false}
        referrerPolicy="strict-origin-when-cross-origin" style={{ left: tile.left, top: tile.top }}
        onError={() => setTileError(true)} onLoad={() => setTileError(false)} />)}
      {pinPosition && <div className="map-pin" style={pinPosition}><MapPin size={34} fill="#e84439" /></div>}
    </div>
    <div className="map-controls">
      <button onClick={() => setLayersOpen(!layersOpen)} aria-label="Map style"><Layers size={21} /></button>
      <button onClick={locate} aria-label="Find my location"><Crosshair size={21} /></button>
      <div className="map-zoom"><button onClick={() => zoomAt(1)} aria-label="Zoom in"><Plus size={19} /></button>
        <button onClick={() => zoomAt(-1)} aria-label="Zoom out"><Minus size={19} /></button></div>
    </div>
    {layersOpen && <div className="map-layer-menu">
      {(["standard", "muted"] as const).map((s) => <button key={s} aria-pressed={style === s}
        onClick={() => { setStyle(s); setLayersOpen(false); }}>{s === "standard" ? "Explore" : "Muted"}</button>)}
    </div>}
    {notice && <button className="map-notice" onClick={() => setNotice("")}>{notice} <X size={14} /></button>}
    {tileError && <div className="map-offline">Map tiles may need an internet connection.</div>}
    <div className={"map-attribution " + (expanded ? "expanded" : "")}>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
      <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">Report a map issue</a>
    </div>
    <div className={"map-sheet " + (expanded ? "expanded" : "")}>
      <button className="map-handle" onClick={() => setExpanded(!expanded)} aria-label={expanded ? "Collapse map panel" : "Expand map panel"}><span /></button>
      <label className="map-search"><Search size={20} /><input ref={searchRef} placeholder="Search Maps" value={query}
        onFocus={() => setExpanded(true)} onChange={(e) => { setQuery(e.target.value); setExpanded(true); }} />
        {query && <button onClick={() => { setQuery(""); searchRef.current?.focus(); }} aria-label="Clear search"><X size={17} /></button>}</label>
      {expanded && <div className="map-sheet-content">
        {query.trim() ? <>
          <h2>Places</h2>
          {results.length ? results.map((p) => <button className="map-place-row" key={p.id} onClick={() => selectPlace(p)}>
            <MapPin size={19} /><span><strong>{p.name}</strong><small>{p.subtitle}</small></span></button>) :
            <p className="map-muted-text">No matches in the suggested places. You can also tap the map to drop a pin.</p>}
        </> : selected ? <>
          <div className="map-place-heading"><span><h2>{selected.name}</h2><p>{selected.subtitle}</p></span>
            <button onClick={() => setSelected(null)} aria-label="Close place"><X size={19} /></button></div>
          <div className="map-place-actions">
            <button onClick={() => toggleFavorite(selected)}><Bookmark size={18} fill={favorites.some((p) => p.id === selected.id) ? "currentColor" : "none"} />
              {favorites.some((p) => p.id === selected.id) ? "Saved" : "Save"}</button>
            <a href={"https://www.openstreetmap.org/?mlat=" + selected.lat + "&mlon=" + selected.lon + "#map=16/" + selected.lat + "/" + selected.lon}
              target="_blank" rel="noreferrer"><Compass size={18} /> Open map</a>
          </div>
        </> : <>
          <h2>{favorites.length ? "Favorites" : "Suggested places"}</h2>
          {(favorites.length ? favorites : mapPlaces.slice(0, 4)).map((p) =>
            <button className="map-place-row" key={p.id} onClick={() => selectPlace(p)}>
              {favorites.length ? <Bookmark size={19} /> : <MapPin size={19} />}<span><strong>{p.name}</strong><small>{p.subtitle}</small></span>
            </button>)}
        </>}
        <button className="map-collapse" onClick={() => setExpanded(false)}><ChevronDown size={16} /> Show map</button>
      </div>}
      {!expanded && <button className="map-expand" onClick={() => setExpanded(true)}><ChevronUp size={16} /> Explore places</button>}
    </div>
  </section>;
}
