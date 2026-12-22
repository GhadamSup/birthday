import {
  Gift,
  Image,
  MessageCircle,
  Music,
  NotebookPen,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import Dock from "../components/Dock";
import AppIcon from "../components/AppIcon";

import ClockWidget from "../components/widgets/ClockWidget";
import PhotoWidget from "../components/widgets/PhotoWidget";
import VinylWidget from "../components/widgets/VinylWidget";
import type { MusicPlayer } from "../hooks/useMusicPlayer";

import { texts } from "../config/texts";
import { mockApps } from "../config/mockApps";

interface HomeScreenProps {
  onOpenApp: (appId: string, rect?: DOMRect, photoId?: number) => void;
  active: boolean;
  player: MusicPlayer;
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
}: HomeScreenProps) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.section
      className="home-screen"
      inert={!active}
      aria-hidden={!active || undefined}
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
      <div className="launcher-content launcher-layout launcher-widgets">
        <div className="launcher-layout-widget layout-clock"><ClockWidget /></div>
        <div className="launcher-layout-widget layout-gallery"><PhotoWidget onOpenApp={onOpenApp} /></div>
        <div className="launcher-layout-widget layout-vinyl">
          <VinylWidget player={player} onOpenMusic={() => onOpenApp("music")} />
        </div>
        {appPositions.map(({ app: index, row, col }) => {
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
      </div>
      <Dock onOpenApp={onOpenApp} />
    </motion.section>
  );
}
