import {
  Gift,
  Image,
  MessageCircle,
  Music,
  NotebookPen,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef } from "react";

import Dock from "../components/Dock";
import AppIcon from "../components/AppIcon";

import ClockWidget from "../components/widgets/ClockWidget";
import PhotoWidget from "../components/widgets/PhotoWidget";

import { texts } from "../config/texts";

interface HomeScreenProps {
  onOpenApp: (appId: string, rect?: DOMRect) => void;
  page: number;
  onPageChange: (page: number) => void;
  active: boolean;
}

const row1Apps = [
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
];

const row2Apps = [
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
];

export default function HomeScreen({
  onOpenApp,
  page,
  onPageChange,
  active,
}: HomeScreenProps) {
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const reduceMotion = useReducedMotion();
  return (
    <motion.section
      className="home-screen"
      inert={!active}
      aria-hidden={!active || undefined}
      onTouchStart={(event) => {
        const point = event.touches[0];
        touch.current = { x: point.clientX, y: point.clientY };
        swiped.current = false;
      }}
      onTouchEnd={(event) => {
        if (!touch.current) return;
        const dx = event.changedTouches[0].clientX - touch.current.x;
        const dy = event.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          swiped.current = true;
          window.setTimeout(() => { swiped.current = false; }, 350);
          onPageChange(Math.max(0, Math.min(1, page + (dx < 0 ? 1 : -1))));
        }
        touch.current = null;
      }}
      onTouchCancel={() => { touch.current = null; }}
      onClickCapture={(event) => {
        if (swiped.current) {
          event.preventDefault();
          event.stopPropagation();
          swiped.current = false;
        }
      }}
      initial={{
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
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <div className="launcher-content">
        {page === 0 && <div className="launcher-widgets">
          <ClockWidget />
          <PhotoWidget onOpenApp={onOpenApp} />
        </div>}

        <motion.div className="launcher-app-grid" key={page}
          initial={reduceMotion ? false : { opacity: 0, x: page === 0 ? -18 : 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22 }}
        >
          {(page === 0 ? row1Apps : row2Apps).map((app) => (
            <AppIcon
              key={app.id}
              appId={app.id}
              name={app.name}
              icon={app.icon}
              gradient={app.gradient}
              badge={"badge" in app ? app.badge : undefined}
              onClick={(event) => onOpenApp(app.id, event.currentTarget.querySelector(".app-icon")?.getBoundingClientRect())}
            />
          ))}
        </motion.div>
      </div>
      <nav className="launcher-pages" aria-label="Home screen pages">
        {[0, 1].map((index) => (
          <button key={index} aria-label={`Page ${index + 1}`}
            aria-current={page === index ? "page" : undefined}
            onClick={() => onPageChange(index)}><span /></button>
        ))}
      </nav>
      <Dock onOpenApp={onOpenApp} />
    </motion.section>
  );
}
