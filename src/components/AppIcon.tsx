import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Trash2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { mockApps } from "../config/mockApps";
import { storeApps } from "../config/storeApps";

interface AppIconProps {
  appId: string;
  name: string;
  icon: LucideIcon;
  gradient: string;
  badge?: number;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  onRemove?: () => void;
}

const iconFiles: Record<string, string> = {
  ...Object.fromEntries(mockApps.map((app) => [app.id, app.file])),
  ...Object.fromEntries(storeApps.flatMap((app) => app.iconFile ? [[app.id, app.iconFile]] : [])),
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
  onRemove,
}: AppIconProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const start = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const menuOpenedAt = useRef(0);
  const reduceMotion = useReducedMotion();
  const [menu, setMenu] = useState<{ left: number; top: number; host: Element } | null>(null);

  const clearPress = () => {
    window.clearTimeout(timer.current);
    start.current = null;
  };

  useEffect(() => {
    const cancel = () => window.clearTimeout(timer.current);
    window.addEventListener("blur", cancel);
    return () => {
      cancel();
      window.removeEventListener("blur", cancel);
    };
  }, []);
  useEffect(() => {
    if (!menu) return;
    menuButtonRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Tab") {
        if (event.key === "Escape") event.preventDefault();
        setMenu(null);
        suppressClick.current = false;
        buttonRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menu]);

  const openMenu = () => {
    const button = buttonRef.current;
    const host = button?.closest(".phone-interface");
    if (!button || !host) return;
    menuOpenedAt.current = Date.now();
    const icon = button.querySelector(".app-icon")?.getBoundingClientRect() ?? button.getBoundingClientRect();
    const bounds = host.getBoundingClientRect();
    const width = Math.min(210, bounds.width - 24);
    setMenu({
      host,
      left: Math.max(12, Math.min(icon.left - bounds.left, bounds.width - width - 12)),
      top: Math.max(12, icon.bottom - bounds.top + (onRemove ? 112 : 68) <= bounds.height
        ? icon.bottom - bounds.top + 8 : icon.top - bounds.top - (onRemove ? 108 : 64)),
    });
    suppressClick.current = true;
  };

  const beginPress = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    clearPress();
    suppressClick.current = false;
    start.current = { x: event.clientX, y: event.clientY };
    const touch = event.pointerType === "touch";
    timer.current = window.setTimeout(() => {
      openMenu();
      if (touch && !reduceMotion && "vibrate" in navigator) navigator.vibrate(10);
    }, 500);
  };

  return (
    <>
    <motion.button
      ref={buttonRef}
      className="app-icon-wrapper"
      data-app-id={appId}
      whileTap={reduceMotion ? undefined : { scale: 0.93 }}
      onPointerDown={beginPress}
      onPointerUp={clearPress}
      onPointerCancel={clearPress}
      onPointerLeave={clearPress}
      onPointerMove={(event) => {
        if (start.current && Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > 10) clearPress();
      }}
      onContextMenu={(event) => { event.preventDefault(); clearPress(); openMenu(); }}
      onKeyDown={(event) => {
        if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
          event.preventDefault();
          openMenu();
        }
      }}
      onClick={(event) => {
        if (suppressClick.current) { suppressClick.current = false; event.preventDefault(); return; }
        onClick(event);
      }}
      aria-label={name || appId}
      aria-haspopup="menu"
      aria-expanded={Boolean(menu)}
    >
      <div
        className={`app-icon${iconFiles[appId] ? " app-icon-image" : ""}${["music", "notes", "memories", "settings"].includes(appId) ? " app-icon-enlarged" : ""}`}
        style={{
          background: gradient,
        }}
      >
        {iconFiles[appId] ? (
          <img src={`${import.meta.env.BASE_URL}app_icons/${encodeURIComponent(iconFiles[appId])}`} alt="" draggable={false} />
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
    {menu && createPortal(
      <div className="icon-menu-backdrop" onClick={() => {
        if (Date.now() - menuOpenedAt.current < 300) return;
        setMenu(null);
        suppressClick.current = false;
        buttonRef.current?.focus({ preventScroll: true });
      }}>
        <motion.div className="icon-context-menu" role="menu" aria-label={`${name} actions`}
          style={{ left: menu.left, top: menu.top }}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.16 }}
          onClick={(event) => event.stopPropagation()}>
          <button ref={menuButtonRef} role="menuitem" onClick={() => {
            setMenu(null);
            suppressClick.current = false;
            buttonRef.current?.click();
          }}><ExternalLink size={17} /> Open {name}</button>
          {onRemove && <button role="menuitem" className="icon-remove-action" onClick={() => {
            setMenu(null);
            suppressClick.current = false;
            onRemove();
          }}><Trash2 size={17} /> Remove App</button>}
        </motion.div>
      </div>, menu.host
    )}
    </>
  );
}
