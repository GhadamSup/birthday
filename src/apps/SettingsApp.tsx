import { useRef, useState } from "react";
import {
  Accessibility, Bluetooth, ChevronLeft, ChevronRight, CircleHelp,
  Contrast, Cpu, Heart, House, Info, Moon, Plane, Search, Settings, Signal, Sun,
  Volume2, Wifi, type LucideIcon,
} from "lucide-react";
import type { Appearance, useLauncherSettings } from "../hooks/useLauncherSettings";
import { BIRTHDAY_CODE } from "../config/spaceCode";
import ClueProgress from "../components/ClueProgress";

type Page = "root" | "general" | "about" | "software" | "appearance" | "home" | "sounds" | "focus" |
  "accessibility" | "wifi" | "bluetooth" | "cellular";

const pages: Record<Page, string> = {
  root: "Settings", general: "General", about: "About", software: "Software Information", appearance: "Appearance",
  home: "Home Screen", sounds: "Sounds & Haptics", focus: "Focus",
  accessibility: "Accessibility", wifi: "Wi-Fi", bluetooth: "Bluetooth", cellular: "Cellular",
};
const rowIcons: Partial<Record<Page, { icon: LucideIcon; color: string }>> = {
  general: { icon: Settings, color: "#85858a" },
  about: { icon: Info, color: "#85858a" },
  appearance: { icon: Contrast, color: "#2587ee" },
  home: { icon: House, color: "#2587ee" },
  sounds: { icon: Volume2, color: "#fa4258" },
  focus: { icon: Moon, color: "#7656d5" },
  accessibility: { icon: Accessibility, color: "#2587ee" },
  wifi: { icon: Wifi, color: "#2587ee" },
  bluetooth: { icon: Bluetooth, color: "#2587ee" },
  cellular: { icon: Signal, color: "#34c759" },
};
const groups: Page[][] = [
  ["wifi", "bluetooth", "cellular"],
  ["sounds", "focus"],
  ["general", "appearance", "home", "accessibility"],
];
const searchPages = Object.keys(rowIcons) as Exclude<Page, "root">[];

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return <button type="button" className={`settings-switch ${checked ? "on" : ""}`}
    role="switch" aria-label={label} aria-checked={checked} onClick={onChange}><span /></button>;
}

interface Props {
  launcher: ReturnType<typeof useLauncherSettings>;
  brightness: number;
  onBrightness: (value: number) => void;
  volume: number;
  onVolume: (value: number) => void;
  focus: boolean;
  onFocus: (value: boolean) => void;
}

export default function SettingsApp({ launcher, brightness, onBrightness, volume, onVolume, focus, onFocus }: Props) {
  const { settings, update, setSwitches } = launcher;
  const [stack, setStack] = useState<Page[]>(["root"]);
  const [compact, setCompact] = useState(false);
  const [query, setQuery] = useState("");
  const [versionTaps, setVersionTaps] = useState(0);
  const [secretCode, setSecretCode] = useState("");
  const [codeError, setCodeError] = useState(false);
  const [surprise, setSurprise] = useState(false);
  const edgeStart = useRef<{ x: number; y: number } | null>(null);
  const page = stack[stack.length - 1];
  const go = (next: Page) => { setStack((old) => [...old, next]); setCompact(false); setQuery(""); };
  const back = () => { setStack((old) => old.length > 1 ? old.slice(0, -1) : old); setCompact(false); };
  const toggleConnection = (name: "wifi" | "bluetooth" | "cellular" | "airplane") => {
    setSwitches((old) => name === "airplane"
      ? { ...old, airplane: !old.airplane, wifi: old.airplane, bluetooth: old.airplane, cellular: old.airplane }
      : { ...old, [name]: !old[name] });
  };
  const value = (id: Page) => {
    if (id === "wifi") return settings.switches.wifi ? "Connected" : "Off";
    if (id === "bluetooth") return settings.switches.bluetooth ? "On" : "Off";
    if (id === "cellular") return settings.switches.cellular ? "On" : "Off";
    if (id === "appearance") return settings.appearance[0].toUpperCase() + settings.appearance.slice(1);
    if (id === "focus") return focus ? "On" : "Off";
    return "";
  };
  const row = (id: Page) => {
    const item = rowIcons[id];
    if (!item) return null;
    const Icon = item.icon;
    return <button className="settings-row" key={id} onClick={() => go(id)}>
      <span className="settings-row-icon" style={{ background: item.color }}><Icon size={17} strokeWidth={2.2} /></span>
      <span className="settings-row-name">{pages[id]}</span>
      {value(id) && <span className="settings-value">{value(id)}</span>}
      <ChevronRight className="settings-chevron" size={17} />
    </button>;
  };
  const airplane = <div className="settings-row">
    <span className="settings-row-icon" style={{ background: "#ff941f" }}><Plane size={17} /></span>
    <span className="settings-row-name">Airplane Mode</span>
    <Toggle label="Airplane Mode" checked={settings.switches.airplane} onChange={() => toggleConnection("airplane")} />
  </div>;
  const switchRow = (label: string, checked: boolean, action: () => void) =>
    <div className="settings-row"><span className="settings-row-name">{label}</span>
      <Toggle label={label} checked={checked} onChange={action} /></div>;
  const slider = (label: string, amount: number, min: number, change: (n: number) => void, Icon: LucideIcon) =>
    <div className="settings-slider-group"><Icon size={20} /><input type="range" min={min} max="100"
      aria-label={label} value={amount} onChange={(e) => change(Number(e.target.value))} /><span>{amount}%</span></div>;
  const results = searchPages.filter((id) => pages[id].toLowerCase().includes(query.trim().toLowerCase()));

  return <section className="settings-screen" aria-label="Settings"
    onTouchStart={(event) => {
      const touch = event.touches[0];
      const left = event.currentTarget.getBoundingClientRect().left;
      edgeStart.current = page !== "root" && touch.clientX - left < 28
        ? { x: touch.clientX, y: touch.clientY } : null;
    }}
    onTouchEnd={(event) => {
      const start = edgeStart.current;
      const touch = event.changedTouches[0];
      if (start && touch.clientX - start.x > 65 && Math.abs(touch.clientY - start.y) < 45) back();
      edgeStart.current = null;
    }}
    onTouchCancel={() => { edgeStart.current = null; }}>
    <div className="settings-nav">
      {page !== "root" && <button className="settings-back" onClick={back} aria-label="Back"><ChevronLeft size={23} /></button>}
      <span className={compact ? "visible" : ""}>{pages[page]}</span>
    </div>
    <div className="settings-scroll" key={page} onScroll={(e) => setCompact(e.currentTarget.scrollTop > 48)}>
      <h1 className="settings-title">{pages[page]}</h1>
      {page === "root" && <>
        <label className="settings-search"><Search size={18} /><input placeholder="Search" value={query}
          onChange={(e) => setQuery(e.target.value)} aria-label="Search Settings" /></label>
        {query.trim() ? <div className="settings-group">
          {results.length ? results.map(row) : <p className="settings-note">No matching settings</p>}
        </div> : <>
          <button className="settings-account" onClick={() => go("about")}>
            <span className="settings-avatar"><img src={`${import.meta.env.BASE_URL}img/moon.avif`} alt="" /></span><span><strong>Zima</strong><small>2021/08/08</small></span>
            <ChevronRight className="settings-chevron" size={18} />
          </button>
          {groups.map((group, index) => <div className="settings-group" key={index}>
            {index === 0 && airplane}{group.map(row)}
          </div>)}
        </>}
      </>}
      {page === "appearance" && <>
        <div className="settings-appearance">
          {(["light", "dark", "system"] as Appearance[]).map((mode) =>
            <button key={mode} className={settings.appearance === mode ? "selected" : ""}
              aria-pressed={settings.appearance === mode} onClick={() => update("appearance", mode)}>
              <span className={`settings-sample sample-${mode}`}><i /><i /><i /></span>
              {mode[0].toUpperCase() + mode.slice(1)}
            </button>)}
        </div>
        <h2 className="settings-section-title">Brightness</h2>
        {slider("Brightness", brightness, 25, onBrightness, Sun)}
        <p className="settings-note">Adjust the brightness of the launcher.</p>
      </>}
      {page === "home" && <>
        <div className="settings-group">{switchRow("Notification Badges", settings.showBadges, () => update("showBadges", !settings.showBadges))}</div>
        <h2 className="settings-section-title">Wallpaper dimming</h2>
        {slider("Wallpaper dimming", settings.wallpaperDim, 0, (n) => update("wallpaperDim", Math.min(70, n)), Sun)}
      </>}
      {page === "sounds" && <>
        <h2 className="settings-section-title">Media volume</h2>
        {slider("Media volume", volume, 0, onVolume, Volume2)}
      </>}
      {page === "focus" && <div className="settings-group">{switchRow("Focus", focus, () => onFocus(!focus))}</div>}
      {page === "accessibility" && <div className="settings-group">
        {switchRow("Reduce Motion", settings.reduceMotion, () => update("reduceMotion", !settings.reduceMotion))}
      </div>}
      {(page === "wifi" || page === "bluetooth" || page === "cellular") && <>
        <div className="settings-group">{switchRow(`${pages[page]}`, settings.switches[page], () => toggleConnection(page))}</div>
        <p className="settings-note">This switch is simulated within Birthday Space.</p>
      </>}
      {page === "general" && <div className="settings-group">{row("about")}{row("accessibility")}</div>}
      {page === "about" && <div className="settings-group">
        <div className="settings-row"><Cpu className="settings-detail-icon" size={19} /><span className="settings-row-name">Name</span><span className="settings-value">Zima</span></div>
        <button className="settings-row" onClick={() => go("software")}><CircleHelp className="settings-detail-icon" size={19} />
          <span className="settings-row-name">Software Information</span><ChevronRight className="settings-chevron" size={17} /></button>
      </div>}
      {page === "software" && <>
        <div className="settings-group">
          <div className="settings-row"><span className="settings-row-name">Software</span><span className="settings-value">Web launcher</span></div>
          <button className="settings-row" onClick={() => setVersionTaps((n) => Math.min(7, n + 1))}>
            <span className="settings-row-name">Version</span><span className="settings-value">27.0</span>
          </button>
        </div>
        {versionTaps >= 4 && versionTaps < 7 && <p className="settings-note" role="status">{7 - versionTaps} taps remaining</p>}
        {versionTaps >= 7 && !surprise && <ClueProgress />}
        {versionTaps >= 7 && !surprise && <form className="settings-secret-form" onSubmit={(event) => {
          event.preventDefault();
          if (secretCode === BIRTHDAY_CODE) { setSurprise(true); setCodeError(false); }
          else { setCodeError(true); setSecretCode(""); }
        }}>
          <label htmlFor="birthday-code">Enter the 4-digit code</label>
          <input id="birthday-code" type="password" inputMode="numeric" autoComplete="off" maxLength={4}
            pattern="[0-9]{4}" required value={secretCode} placeholder="••••"
            onChange={(event) => { setSecretCode(event.target.value.replace(/\D/g, "").slice(0, 4)); setCodeError(false); }} />
          <button type="submit" disabled={secretCode.length !== 4}>Unlock</button>
          {codeError && <p role="alert">That code isn’t right. Try again.</p>}
        </form>}
        {surprise && <div className="settings-surprise" role="status">
          <Heart size={30} fill="currentColor" />
          <strong>Happy birthday ❤️</strong>
          <span>You found the secret in Birthday Space.</span>
        </div>}
      </>}
    </div>
  </section>;
}
