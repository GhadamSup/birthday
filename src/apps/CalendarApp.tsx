import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CalendarDays, ChevronLeft, Gift, List, Plus, Search, X } from "lucide-react";
import { configuredBirthday, type Birthday } from "../config/birthday";
import { useClues } from "../clueContext";
import ClueCard from "../components/ClueCard";

type Sheet = "edit" | "event" | "jump" | "search" | "calendars" | null;
const storageKey = "birthday-space-birthday";
const months = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleDateString("en-US", { month: "long" }));
const weekdays = ["S", "M", "T", "W", "T", "F", "S"];
const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const dateLabel = (date: Date) => date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

function readBirthday(): Birthday | null {
  try {
    const stored = localStorage.getItem(storageKey);
    const value = stored ? JSON.parse(stored) as Birthday | null : configuredBirthday;
    if (!value || !Number.isInteger(value.month) || !Number.isInteger(value.day) ||
      value.month < 1 || value.month > 12 || value.day < 1 || value.day > daysInMonth(2000, value.month - 1)) return null;
    return value;
  } catch { return null; }
}

function CalendarSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); }
      if (event.key !== "Tab") return;
      const items = panel.current?.querySelectorAll<HTMLElement>("button:not(:disabled), input, select");
      if (!items?.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); previous?.focus({ preventScroll: true }); };
  }, [onClose]);
  return <div className="calendar-overlay" onClick={onClose}>
    <div className="calendar-sheet" ref={panel} role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()}>
      <header><h2>{title}</h2><button ref={closeRef} onClick={onClose} aria-label="Close"><X size={20} /></button></header>
      {children}
    </div>
  </div>;
}

export default function CalendarApp({ onContinue }: { onContinue: () => void }) {
  const { reveal } = useClues();
  const [giftTaps, setGiftTaps] = useState(0);
  const [birthday, setBirthday] = useState<Birthday | null>(readBirthday);
  const [selected, setSelected] = useState(() => new Date());
  const [view, setView] = useState<"month" | "list">("month");
  const [showBirthday, setShowBirthday] = useState(true);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [draftMonth, setDraftMonth] = useState(1);
  const [draftDay, setDraftDay] = useState(1);
  const [draftYear, setDraftYear] = useState("");
  const [jumpYear, setJumpYear] = useState(selected.getFullYear());
  const [search, setSearch] = useState("");
  const touch = useRef<{ x: number; y: number } | null>(null);
  const year = selected.getFullYear(), month = selected.getMonth(), day = selected.getDate();
  const today = new Date();
  const isToday = (n: number) => year === today.getFullYear() && month === today.getMonth() && n === today.getDate();
  const hasBirthday = (n: number) => showBirthday && birthday?.month === month + 1 && birthday.day === n;
  const closeSheet = useCallback(() => setSheet(null), []);
  const selectMonth = (y: number, m: number, d = day) => {
    const target = new Date(y, m, 1);
    target.setDate(Math.min(d, daysInMonth(target.getFullYear(), target.getMonth())));
    setSelected(target);
  };
  const openEditor = () => {
    setDraftMonth(birthday?.month ?? month + 1);
    setDraftDay(birthday?.day ?? day);
    setDraftYear(birthday?.year ? String(birthday.year) : "");
    setSheet("edit");
  };
  const saveBirthday = () => {
    const value: Birthday = { month: draftMonth, day: draftDay };
    if (draftYear) value.year = Number(draftYear);
    setBirthday(value);
    try { localStorage.setItem(storageKey, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ }
    const validDay = Math.min(draftDay, daysInMonth(year, draftMonth - 1));
    setSelected(new Date(year, draftMonth - 1, validDay));
    setSheet(null);
  };
  const nextBirthday = () => {
    if (!birthday) return;
    let y = today.getFullYear();
    while (daysInMonth(y, birthday.month - 1) < birthday.day ||
      new Date(y, birthday.month - 1, birthday.day, 23, 59, 59) < today) y++;
    setSelected(new Date(y, birthday.month - 1, birthday.day));
    setView("month");
    setSheet(null);
  };
  const start = new Date(year, month, 1).getDay();
  const count = daysInMonth(year, month);
  const cells = Math.ceil((start + count) / 7) * 7;
  const birthdayInMonth = showBirthday && birthday && birthday.month === month + 1 && birthday.day <= count;

  return <section className="calendar-app" aria-label="Calendar">
    <header className="calendar-toolbar">
      <button className="calendar-year" onClick={() => { setJumpYear(year); setSheet("jump"); }} aria-label="Choose year and month">
        <ChevronLeft size={21} />{year}
      </button>
      <div className="calendar-tools">
        <button onClick={() => { setView(view === "month" ? "list" : "month"); }}
          aria-label={view === "month" ? "Show list" : "Show month"}>{view === "month" ? <List size={23} /> : <CalendarDays size={23} />}</button>
        <button onClick={() => { setSearch(""); setSheet("search"); }} aria-label="Search calendar"><Search size={22} /></button>
        <button onClick={openEditor} aria-label={birthday ? "Edit birthday" : "Add birthday"}><Plus size={25} /></button>
      </div>
    </header>
    <div className="calendar-scroll"
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) selectMonth(year, month + (dx < 0 ? 1 : -1));
        touch.current = null;
      }} onTouchCancel={() => { touch.current = null; }}>
      <div className="calendar-month-heading">
        <h1>{months[month]}</h1>
        <div><button onClick={() => selectMonth(year, month - 1)} aria-label="Previous month">‹</button>
          <button onClick={() => selectMonth(year, month + 1)} aria-label="Next month">›</button></div>
      </div>
      {view === "month" && <>
        <div className="calendar-weekdays">{weekdays.map((name, i) => <span key={i}>{name}</span>)}</div>
        <div className="calendar-days">
          {Array.from({ length: cells }, (_, i) => {
            const n = i - start + 1;
            return n < 1 || n > count ? <span className="calendar-blank" key={i} /> :
              <button key={i} className={`calendar-day ${day === n ? "selected" : ""} ${isToday(n) ? "today" : ""}`}
                aria-label={dateLabel(new Date(year, month, n))} aria-pressed={day === n}
                onClick={() => setSelected(new Date(year, month, n))}>
                <span>{n}</span>{hasBirthday(n) && <i />}
              </button>;
          })}
        </div>
      </>}
      <div className="calendar-agenda">
        <h2>{view === "list" ? `${months[month]} events` : dateLabel(selected)}</h2>
        {(view === "list" ? birthdayInMonth : hasBirthday(day)) ? <button className="calendar-event" onClick={() => setSheet("event")}>
          <span className="calendar-event-bar" /><span><strong>Birthday 🎂</strong><small>All-day · Every year</small></span><Gift size={20} />
        </button> : <p className="calendar-empty">{birthday ? "No events" : "No birthday added yet."}</p>}
        {!birthday && <button className="calendar-link" onClick={openEditor}>Set birthday</button>}
        {birthday && <button className="calendar-link" onClick={nextBirthday}>Go to next birthday</button>}
      </div>
    </div>
    <footer className="calendar-bottom">
      <button onClick={() => { setSelected(new Date()); setView("month"); }}>Today</button>
      <button onClick={onContinue}>Open Letter</button>
      <button onClick={() => setSheet("calendars")} aria-label="Calendars"><CalendarDays size={20} /></button>
    </footer>
    {sheet && <CalendarSheet title={sheet === "edit" ? "Birthday" : sheet === "event" ? "Event Details" : sheet === "jump" ? "Choose Date" : sheet === "calendars" ? "Calendars" : "Search"} onClose={closeSheet}>
      {sheet === "edit" && <form className="calendar-form" onSubmit={(e) => { e.preventDefault(); saveBirthday(); }}>
        <label>Month<select value={draftMonth} onChange={(e) => {
          const m = Number(e.target.value); setDraftMonth(m); setDraftDay((d) => Math.min(d, daysInMonth(2000, m - 1)));
        }}>{months.map((m, i) => <option value={i + 1} key={m}>{m}</option>)}</select></label>
        <label>Day<select value={draftDay} onChange={(e) => setDraftDay(Number(e.target.value))}>
          {Array.from({ length: daysInMonth(2000, draftMonth - 1) }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
        </select></label>
        <label>Birth year (optional)<input type="number" min="1" max={today.getFullYear()} placeholder="Year"
          value={draftYear} onChange={(e) => setDraftYear(e.target.value)} /></label>
        <p>Repeats every year.</p><button className="calendar-primary" type="submit">Done</button>
      </form>}
      {sheet === "event" && birthday && <div className="calendar-event-detail">
        <button className="calendar-gift" aria-label="Birthday gift" onClick={() => {
          const next = Math.min(3, giftTaps + 1);
          setGiftTaps(next);
          if (next === 3) reveal("calendar");
        }}><Gift size={30} /></button><h3>Birthday 🎂</h3><p>{months[birthday.month - 1]} {birthday.day}{birthday.year ? `, ${birthday.year}` : ""}</p>
        {giftTaps > 0 && giftTaps < 3 && <p role="status">{3 - giftTaps} more taps</p>}
        {giftTaps >= 3 && <ClueCard id="calendar" />}
        <p>All-day · Every year</p><button className="calendar-primary" onClick={openEditor}>Edit birthday</button>
        <button className="calendar-link" onClick={onContinue}>Open Letter</button>
      </div>}
      {sheet === "jump" && <div className="calendar-form">
        <label>Year<input type="number" min="100" max="9999" value={jumpYear}
          onChange={(e) => setJumpYear(Number(e.target.value))} /></label>
        <div className="calendar-month-picker">{months.map((m, i) => <button key={m} onClick={() => {
          if (jumpYear < 100 || jumpYear > 9999) return;
          selectMonth(jumpYear, i); setSheet(null);
        }}>{m.slice(0, 3)}</button>)}</div>
      </div>}
      {sheet === "search" && <div className="calendar-form">
        <input aria-label="Search events" placeholder="Search events" value={search} onChange={(e) => setSearch(e.target.value)} />
        {birthday && "birthday".includes(search.trim().toLowerCase()) ?
          <button className="calendar-link" onClick={nextBirthday}>Birthday · {months[birthday.month - 1]} {birthday.day}</button> :
          <p>No matching events</p>}
      </div>}
      {sheet === "calendars" && <div className="calendar-form">
        <label className="calendar-visibility"><span>Birthday calendar</span>
          <input type="checkbox" checked={showBirthday} onChange={(e) => setShowBirthday(e.target.checked)} /></label>
      </div>}
    </CalendarSheet>}
  </section>;
}
