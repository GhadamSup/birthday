import {
  Gift,
  Image,
  MessageCircle,
  Music,
  NotebookPen,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

import Dock from "../components/Dock";
import AppIcon from "../components/AppIcon";

import ClockWidget from "../components/widgets/ClockWidget";
import PhotoWidget from "../components/widgets/PhotoWidget";
import VinylWidget from "../components/widgets/VinylWidget";
import type { MusicPlayer } from "../hooks/useMusicPlayer";

import { texts } from "../config/texts";
import { mockApps } from "../config/mockApps";
import { storeApps } from "../config/storeApps";

interface HomeScreenProps {
  onOpenApp: (appId: string, rect?: DOMRect, photoId?: number) => void;
  active: boolean;
  player: MusicPlayer;
  installedApps: string[];
  hiddenApps: string[];
  onRemoveApp: (id: string) => void;
  onManageHidden: () => void;
}

const launcherApps = [
  {
    id: "messages",
    name: texts.homeScreen.apps.messages,
    icon: MessageCircle,
    gradient:
      "linear-gradient(145deg, #69e59b, #209b67)",
    badge: 1,
  },
  {
    id: "photos",
    name: texts.homeScreen.apps.photos,
    icon: Image,
    gradient:
      "linear-gradient(145deg, #ff9a9e, #a66cff)",
  },
  {
    id: "music",
    name: texts.homeScreen.apps.music,
    icon: Music,
    gradient:
      "linear-gradient(145deg, #ff6f91, #6d4aff)",
  },
  {
    id: "notes",
    name: texts.homeScreen.apps.notes,
    icon: NotebookPen,
    gradient:
      "linear-gradient(145deg, #ffe082, #e6a62c)",
  },
  {
    id: "memories",
    name: texts.homeScreen.apps.memories,
    icon: Sparkles,
    gradient:
      "linear-gradient(145deg, #80d8ff, #536dfe)",
  },
  {
    id: "gift",
    name: texts.homeScreen.apps.gift,
    icon: Gift,
    gradient:
      "linear-gradient(145deg, #ff8fab, #e33d74)",
  },
  ...mockApps,
];

// Each position is a single app cell. Widgets occupy two columns and two rows.
const appPositions = [
  { app: 0, row: 1, col: 3 }, { app: 1, row: 1, col: 4 },
  { app: 2, row: 2, col: 3 }, { app: 3, row: 2, col: 4 },
  { app: 4, row: 3, col: 1 }, { app: 5, row: 3, col: 2 },
  { app: 6, row: 4, col: 1 }, { app: 7, row: 4, col: 2 },
  { app: 8, row: 5, col: 3 }, { app: 9, row: 5, col: 4 },
];

export default function HomeScreen({
  onOpenApp,
  active,
  player,
  installedApps,
  hiddenApps,
  onRemoveApp,
  onManageHidden,
}: HomeScreenProps) {
  const reducedMotion = useReducedMotion();
  const [page, setPage] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const ignoreClickUntil = useRef(0);
  const downloads = installedApps.filter((id) => !hiddenApps.includes(id)).flatMap((id) => {
    const app = storeApps.find((item) => item.id === id);
    return app ? [app] : [];
  });
  const pageCount = 1 + Math.ceil(Math.max(0, downloads.length - 2) / 24);
  const visiblePage = Math.min(page, pageCount - 1);
  const changePage = (next: number) => setPage(Math.max(0, Math.min(pageCount - 1, next)));
  const renderDownloaded = (app: (typeof downloads)[number], row: number, col: number) =>
    <div className="launcher-layout-app" key={app.id} style={{ gridRow: row, gridColumn: col }}>
      <AppIcon appId={app.id} name={app.name} icon={app.icon}
        gradient={`linear-gradient(145deg, ${app.colors[0]}, ${app.colors[1]})`}
        onRemove={() => onRemoveApp(app.id)}
        onClick={(event) => onOpenApp(app.id, event.currentTarget.querySelector(".app-icon")?.getBoundingClientRect())} />
    </div>;
  return (
    <motion.section
      className={`home-screen ${pageCount > 1 ? "has-pages" : ""}`}
      inert={!active}
      aria-hidden={!active || undefined}
      onTouchStart={(event) => {
        touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      }}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        if (!start) return;
        const dx = event.changedTouches[0].clientX - start.x;
        const dy = event.changedTouches[0].clientY - start.y;
        if (pageCount > 1 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          changePage(visiblePage + (dx < 0 ? 1 : -1));
          ignoreClickUntil.current = Date.now() + 300;
        }
        touchStart.current = null;
      }}
      onTouchCancel={() => { touchStart.current = null; }}
      onClickCapture={(event) => {
        if (Date.now() < ignoreClickUntil.current) { event.preventDefault(); event.stopPropagation(); }
      }}
      onKeyDown={(event) => {
        if (pageCount > 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
          event.preventDefault();
          changePage(visiblePage + (event.key === "ArrowRight" ? 1 : -1));
        }
      }}
      initial={reducedMotion ? { opacity: 0 } : {
        opacity: 0,
        y: 30,
        scale: 0.96,
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={{
        duration: reducedMotion ? 0.12 : 0.45,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {visiblePage === 0 ? <div className="launcher-content launcher-layout launcher-widgets">
        <div className="launcher-layout-widget layout-clock"><ClockWidget /></div>
        <div className="launcher-layout-widget layout-gallery"><PhotoWidget onOpenApp={onOpenApp} /></div>
        <div className="launcher-layout-widget layout-vinyl">
          <VinylWidget player={player} onOpenMusic={() => onOpenApp("music")} />
        </div>
        {appPositions.filter(({ app: index }) => !hiddenApps.includes(launcherApps[index].id)).map(({ app: index, row, col }) => {
          const app = launcherApps[index];
          return (
            <div className="launcher-layout-app" key={`${row}-${col}`} style={{ gridRow: row, gridColumn: col }}>
            <AppIcon
              appId={app.id}
              name={app.name}
              icon={app.icon}
              gradient={app.gradient}
              badge={"badge" in app ? app.badge : undefined}
              onClick={(event) => onOpenApp(app.id, event.currentTarget.querySelector(".app-icon")?.getBoundingClientRect())}
            />
            </div>
          );
        })}
        {downloads.slice(0, 2).map((app, index) => renderDownloaded(app, 6, index + 3))}
      </div> : <div className="launcher-content launcher-layout launcher-widgets">
        {downloads.slice(2 + (visiblePage - 1) * 24, 2 + visiblePage * 24)
          .map((app, index) => renderDownloaded(app, Math.floor(index / 4) + 1, index % 4 + 1))}
      </div>}
      {pageCount > 1 && <nav className="home-pages" aria-label="Home Screen pages">
        {Array.from({ length: pageCount }, (_, index) => <button key={index}
          aria-label={`Page ${index + 1}`} aria-current={visiblePage === index ? "page" : undefined}
          onClick={() => changePage(index)}><span /></button>)}
      </nav>}
      {hiddenApps.length > 0 && <button className="home-hidden-apps" onClick={onManageHidden}>Hidden apps</button>}
      <Dock onOpenApp={onOpenApp} />
    </motion.section>
  );
}
