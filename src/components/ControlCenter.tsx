import { useEffect, useRef } from "react";
import { Gift, Image, MessageCircle, Moon, Music, Sun, Volume2, X } from "lucide-react";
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

const shortcuts = [
  { id: "messages", label: "Messages", icon: MessageCircle },
  { id: "photos", label: "Photos", icon: Image },
  { id: "music", label: "Music", icon: Music },
  { id: "gift", label: "Gift", icon: Gift },
];

export default function ControlCenter({
  isOpen, onClose, brightness, onBrightness, volume, onVolume, focus, onFocus, onOpenApp,
}: ControlCenterProps) {
  const reduceMotion = useReducedMotion();
  const panel = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const trigger = document.querySelector<HTMLButtonElement>(".cc-trigger");
    closeButton.current?.focus({ preventScroll: true });
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
      if (event.key === "Tab") {
        const controls = panel.current?.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled)");
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKey, true);
    return () => {
      document.removeEventListener("keydown", handleKey, true);
      trigger?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="system-control-overlay"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}>
          <motion.section ref={panel} className="system-control-panel" role="dialog" aria-modal="true" aria-label="Control Center"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            onClick={(event) => event.stopPropagation()}>
            <header className="system-control-header"
              onTouchStart={(event) => { swipeStart.current = event.touches[0].clientY; }}
              onTouchEnd={(event) => {
                if (swipeStart.current !== null && swipeStart.current - event.changedTouches[0].clientY > 55) onClose();
                swipeStart.current = null;
              }}
              onTouchCancel={() => { swipeStart.current = null; }}>
              <div><h2>Control Center</h2><p>Birthday space</p></div>
              <button ref={closeButton} className="system-control-close" onClick={onClose} aria-label="Close Control Center"><X size={18} /></button>
            </header>

            <div className="system-control-shortcuts">
              {shortcuts.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => { onClose(); onOpenApp(id); }}>
                  <Icon size={22} /><span>{label}</span>
                </button>
              ))}
            </div>

            <div className="system-sliders">
              <label className="system-slider">
                <span className="system-slider-fill" style={{ height: `${brightness}%` }} />
                <span className="system-slider-value" aria-hidden="true">{brightness}%</span>
                <Sun size={22} aria-hidden="true" /><span className="sr-only">Brightness</span>
                <input type="range" min="25" max="100" value={brightness} aria-valuetext={`${brightness} percent`}
                  onChange={(event) => onBrightness(Number(event.target.value))} />
              </label>
              <label className="system-slider">
                <span className="system-slider-fill" style={{ height: `${volume}%` }} />
                <span className="system-slider-value" aria-hidden="true">{volume}%</span>
                <Volume2 size={22} aria-hidden="true" /><span className="sr-only">Volume</span>
                <input type="range" min="0" max="100" value={volume} aria-valuetext={`${volume} percent`}
                  onChange={(event) => onVolume(Number(event.target.value))} />
              </label>
            </div>

            <button className={`system-focus ${focus ? "is-on" : ""}`} aria-pressed={focus} onClick={() => onFocus(!focus)}>
              <Moon size={21} /><span>Focus</span><small>{focus ? "On" : "Off"}</small>
            </button>
            <p className="system-focus-hint">Focus hides launcher badges.</p>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
