import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Gamepad2, House, LayoutGrid, Search, Sparkles, Trophy, type LucideIcon } from "lucide-react";
import { storeApps, type StoreApp } from "../config/storeApps";

type Tab = "Today" | "Games" | "Apps" | "Arcade" | "Search";
const tabs: { name: Tab; icon: LucideIcon }[] = [
  { name: "Today", icon: House }, { name: "Games", icon: Gamepad2 },
  { name: "Apps", icon: LayoutGrid }, { name: "Arcade", icon: Trophy }, { name: "Search", icon: Search },
];
function AppArt({ app, large = false }: { app: StoreApp; large?: boolean }) {
  const Icon = app.icon;
  return <span className={`store-art ${large ? "large" : ""} ${app.iconFile ? "store-art-image" : ""}`} style={{ background: `linear-gradient(145deg, ${app.colors[0]}, ${app.colors[1]})` }} aria-hidden="true">
    {app.iconFile ? <img src={`${import.meta.env.BASE_URL}app_icons/${encodeURIComponent(app.iconFile)}`} alt="" /> :
      <><i /><Icon strokeWidth={1.6} /></>}
  </span>;
}

export default function AppStoreApp({ installed, onInstall, onOpenApp }: {
  installed: string[];
  onInstall: (id: string) => void;
  onOpenApp: (id: string) => void;
}) {
  const [tab, setTab] = useState<Tab>("Today");
  const [selected, setSelected] = useState<StoreApp | null>(null);
  const [installing, setInstalling] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const scroll = useRef<HTMLDivElement>(null);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const install = (app: StoreApp) => {
    if (installed.includes(app.id) || installing.includes(app.id)) return;
    setInstalling((old) => [...old, app.id]);
    timers.current.push(setTimeout(() => {
      onInstall(app.id);
      setInstalling((old) => old.filter((id) => id !== app.id));
    }, 850));
  };
  const open = (app: StoreApp) => {
    setSelected(app);
    scroll.current?.scrollTo(0, 0);
  };
  const changeTab = (next: Tab) => {
    setTab(next); setSelected(null);
    scroll.current?.scrollTo(0, 0);
  };
  const getButton = (app: StoreApp) => {
    const ready = installed.includes(app.id);
    const loading = installing.includes(app.id);
    return <button className="store-get" disabled={loading} onClick={() => ready ? onOpenApp(app.id) : install(app)}
      aria-label={loading ? `Installing ${app.name}` : ready ? `Open ${app.name}` : `Get ${app.name}`}>
      {loading ? <span className="store-spinner" /> : ready ? "OPEN" : "GET"}
    </button>;
  };
  const appRow = (app: StoreApp) => <div className="store-row" key={app.id}>
    <button className="store-row-info" onClick={() => open(app)}>
      <AppArt app={app} /><span><strong>{app.name}</strong><small>{app.subtitle}</small></span>
    </button>{getButton(app)}
  </div>;
  const featured = storeApps.find((app) => app.id === "wish-stars") ?? storeApps[0];
  const filtered = tab === "Games" || tab === "Arcade" ? storeApps.filter((app) => app.category === "Games") :
    tab === "Search" ? storeApps.filter((app) => `${app.name} ${app.subtitle} ${app.category}`.toLowerCase().includes(query.trim().toLowerCase())) :
      storeApps.filter((app) => app.category !== "Games");

  return <section className="store-app" aria-label="App Store">
    {selected && <header className="store-backbar">
      <button onClick={() => setSelected(null)}><ArrowLeft size={20} /> {tab}</button>
    </header>}
    <div className="store-scroll" ref={scroll}>
      {selected ? <div className="store-detail">
        <div className="store-detail-head"><AppArt app={selected} large />
          <div><h1>{selected.name}</h1><p>{selected.subtitle}</p>{getButton(selected)}</div>
        </div>
        <div className="store-facts"><span><small>Category</small><strong>{selected.category}</strong></span>
          <span><small>Age</small><strong>4+</strong></span><span><small>Developer</small><strong>Birthday Space</strong></span></div>
        <h2>Preview</h2>
        <div className="store-preview" style={{ background: `linear-gradient(145deg, ${selected.colors[0]}, ${selected.colors[1]})` }}>
          <AppArt app={selected} large /><strong>{selected.subtitle}</strong><Sparkles size={28} />
        </div>
        <h2>About</h2><p>{selected.description}</p>
      </div> : <>
        {tab === "Today" ? <>
          <div className="store-today-date">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</div>
          <h1 className="store-title">Today</h1>
          <button className="store-feature" style={{ background: `linear-gradient(155deg, ${featured.colors[0]}, ${featured.colors[1]})` }}
            onClick={() => open(featured)}>
            <span className="store-feature-label">FEATURED APP</span>
            <strong>Make a wish</strong><small>Discover {featured.name}</small>
            <AppArt app={featured} large />
          </button>
          <h2 className="store-section">Birthday collection</h2>
          <div className="store-list">{storeApps.map(appRow)}</div>
        </> : <>
          <h1 className="store-title">{tab}</h1>
          {tab === "Search" && <label className="store-search"><Search size={18} />
            <input placeholder="Games, Apps, Stories and More" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>}
          <h2 className="store-section">{tab === "Search" ? (query ? "Results" : "Suggested apps") : "Birthday collection"}</h2>
          <div className="store-list">{(tab === "Search" && !query ? storeApps : filtered).map(appRow)}</div>
          {tab === "Search" && query && filtered.length === 0 && <p className="store-empty">No results found.</p>}
        </>}
      </>}
    </div>
    {!selected && <nav className="store-tabs" aria-label="App Store tabs">
      {tabs.map(({ name, icon: Icon }) => <button key={name} className={tab === name ? "active" : ""}
        aria-current={tab === name ? "page" : undefined} onClick={() => changeTab(name)}><Icon size={21} /><span>{name}</span></button>)}
    </nav>}
  </section>;
}
