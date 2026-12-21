import type { LucideIcon } from "lucide-react";
import type { MouseEvent } from "react";
import { motion } from "motion/react";

interface AppIconProps {
  appId: string;
  name: string;
  icon: LucideIcon;
  gradient: string;
  badge?: number;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}

const iconFiles: Record<string, string> = {
  messages: "apple messages.png",
  photos: "apple gallery.png",
  music: "apple music.webp",
  notes: "notes.webp",
  memories: "calendar.webp",
};

export default function AppIcon({
  appId,
  name,
  icon: Icon,
  gradient,
  badge,
  onClick,
}: AppIconProps) {
  return (
    <motion.button
      className="app-icon-wrapper"
      whileTap={{ scale: 0.86 }}
      onClick={onClick}
      aria-label={name || appId}
    >
      <div
        className={`app-icon${iconFiles[appId] ? " app-icon-image" : ""}${["music", "notes", "memories"].includes(appId) ? " app-icon-enlarged" : ""}`}
        style={{
          background: gradient,
        }}
      >
        {iconFiles[appId] ? (
          <img src={`${import.meta.env.BASE_URL}app_icons/${encodeURIComponent(iconFiles[appId])}`} alt="" />
        ) : (
          <Icon size={26} strokeWidth={2.1} />
        )}
      </div>

      {badge && badge > 0 && (
        <span className="app-badge">
          {badge}
        </span>
      )}

      <span>{name}</span>
    </motion.button>
  );
}
