import { useEffect, useState } from "react";
import { ChevronRight, Heart, Image, Moon, Music, Sun, Volume2, MessageCircle, Gift, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

interface ControlCenterProps {
  isOpen: boolean;
  onClose: () => void;
  brightness: number;
  onBrightness: (value: number) => void;
  volume: number;
  onVolume: (value: number) => void;
  focus: boolean;
  onFocus: (value: boolean) => void;
  onOpenApp: (id: string) => void;
}

export default function ControlCenter({
  isOpen, onClose, brightness, onBrightness, volume, onVolume, focus, onFocus, onOpenApp,
}: ControlCenterProps) {
  const reduceMotion = useReducedMotion();
  const [startY, setStartY] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen, onClose]);

  const shortcuts = [
    { id: "messages", label: "Messages", icon: MessageCircle },
    { id: "photos", label: "Photos", icon: Image },
    { id: "music", label: "Music", icon: Music },
    { id: "gift", label: "Gift", icon: Gift },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="system-control-overlay"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}>
          <motion.section className="system-control-panel" role="dialog" aria-modal="true" aria-label="Control Center"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -12 }}
            transition={{ duration: 0.22 }}
            onClick={(event) => event.stopPropagation()}
            onTouchStart={(event) => {
              if (!(event.target instanceof HTMLInputElement)) setStartY(event.touches[0].clientY);
            }}
            onTouchEnd={(event) => {
              if (startY !== null && startY - event.changedTouches[0].clientY > 70) onClose();
              setStartY(null);
            }}>
            <header className="system-control-header">
              <h2>Control Center</h2>
              <button className="system-control-close" onClick={onClose} aria-label="Close Control Center" autoFocus><X size={18} /></button>
            </header>
            <div className="system-control-shortcuts">
              {shortcuts.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => { onClose(); onOpenApp(id); }}>
                  <Icon size={22} /><span>{label}</span>
                </button>
              ))}
            </div>
            <button className={`system-focus ${focus ? "is-on" : ""}`} aria-pressed={focus} onClick={() => onFocus(!focus)}>
              <Moon size={21} /><span>Focus</span><small>{focus ? "On" : "Off"}</small>
            </button>
            <div className="system-sliders">
              <label className="system-slider">
                <span className="system-slider-fill" style={{ height: `${brightness}%` }} />
                <Sun size={22} /><span className="sr-only">Brightness</span>
                <input type="range" min="25" max="100" value={brightness} onChange={(e) => onBrightness(Number(e.target.value))} />
              </label>
              <label className="system-slider">
                <span className="system-slider-fill" style={{ height: `${volume}%` }} />
                <Volume2 size={22} /><span className="sr-only">Volume</span>
                <input type="range" min="0" max="100" value={volume} onChange={(e) => onVolume(Number(e.target.value))} />
              </label>
            </div>
            <div className="system-control-note"><Heart size={16} /> Birthday space <ChevronRight size={14} /></div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
