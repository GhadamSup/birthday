import {
  Gift,
  Image,
  MessageCircle,
  Music,
} from "lucide-react";
import { motion } from "motion/react";

import AppIcon from "./AppIcon";

import { texts } from "../config/texts";

interface DockProps {
  onOpenApp: (appId: string, rect?: DOMRect) => void;
}

const dockApps = [
  {
    id: "messages",
    name: texts.homeScreen.apps.messages,
    icon: MessageCircle,
    gradient:
      "linear-gradient(145deg, #69e59b, #209b67)",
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
    id: "gift",
    name: texts.homeScreen.apps.gift,
    icon: Gift,
    gradient:
      "linear-gradient(145deg, #ff8fab, #e33d74)",
  },
];

export default function Dock({
  onOpenApp,
}: DockProps) {
  return (
    <motion.div
      className="dock glass"
      initial={{
        opacity: 0,
        y: 30,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        delay: 0.35,
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {dockApps.map((app) => (
        <AppIcon
          key={app.id}
          appId={app.id}
          name={app.name}
          icon={app.icon}
          gradient={app.gradient}
          onClick={(event) => onOpenApp(app.id, event.currentTarget.querySelector(".app-icon")?.getBoundingClientRect())}
        />
      ))}
    </motion.div>
  );
}
