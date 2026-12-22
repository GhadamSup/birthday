import { useEffect, useRef, useState } from "react";
import { Plane, Bluetooth, Image, Flashlight, LockKeyhole, Moon, Pause, Play, Plus, RotateCcw, Sun, Volume2, Wifi, X, BatteryFull, Signal, Minus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { MusicPlayer } from "../hooks/useMusicPlayer";
import type { DeviceSwitches } from "../hooks/useLauncherSettings";
import { texts } from "../config/texts";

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
  player: MusicPlayer;
  switches: DeviceSwitches;
  onSwitches: (value: DeviceSwitches | ((old: DeviceSwitches) => DeviceSwitches)) => void;
}

type SwitchName = keyof DeviceSwitches;

export default function ControlCenter({
  isOpen, onClose, brightness, onBrightness, volume, onVolume, focus, onFocus, onOpenApp, player, switches, onSwitches,
}: ControlCenterProps) {
  const reduceMotion = useReducedMotion();
  const panel = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [visible, setVisible] = useState({ flashlight: true, rotation: true, photos: true });

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    closeButton.current?.focus({ preventScroll: true });
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setEditing(false);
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
      previous?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  const toggle = (name: SwitchName) => {
    onSwitches((old) => name === "airplane"
      ? { ...old, airplane: !old.airplane, wifi: old.airplane, bluetooth: old.airplane, cellular: old.airplane }
      : { ...old, [name]: !old[name] });
  };

  const close = () => { setEditing(false); onClose(); };
  const openApp = (id: string) => { setEditing(false); onClose(); onOpenApp(id); };
  const connection = [
    { name: "airplane" as const, label: "Airplane Mode", Icon: Plane },
    { name: "wifi" as const, label: "Wi-Fi", Icon: Wifi },
    { name: "bluetooth" as const, label: "Bluetooth", Icon: Bluetooth },
    { name: "cellular" as const, label: "Cellular Data", Icon: Signal },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section className="cc-screen" ref={panel} role="dialog" aria-modal="true" aria-label="Control Center"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduceMotion ? 0 : -16 }}
          transition={{ duration: 0.22 }}
          onTouchStart={(event) => {
            touchStart.current = (event.target as HTMLElement).closest(".cc-dismiss") ? event.touches[0].clientY : null;
          }}
          onTouchEnd={(event) => {
            if (touchStart.current !== null && touchStart.current - event.changedTouches[0].clientY > 80 &&
              (panel.current?.scrollTop ?? 0) <= 0) close();
            touchStart.current = null;
          }}
          onTouchCancel={() => { touchStart.current = null; }}>
          <div className="cc-content">
            <div className="cc-top">
              <button ref={closeButton} className="cc-round" onClick={() => setEditing(!editing)}
                aria-label={editing ? "Finish editing controls" : "Edit controls"} aria-pressed={editing}>
                {editing ? <X size={21} /> : <Plus size={22} />}
              </button>
              <span className="cc-battery" aria-label="Battery"><BatteryFull size={21} /></span>
            </div>
            {editing && <div className="cc-edit-options">
              {(["flashlight", "rotation", "photos"] as const).map((name) =>
                <button key={name} onClick={() => setVisible((old) => ({ ...old, [name]: !old[name] }))}>
                  {visible[name] ? <Minus size={16} /> : <Plus size={16} />} {name}
                </button>)}
            </div>}
            <div className="cc-grid">
              <div className="cc-connect cc-glass" aria-label="Connectivity">
                {connection.map(({ name, label, Icon }) =>
                  <button key={name} className={`cc-connect-button cc-${name} ${switches[name] ? "active" : ""}`}
                    aria-label={label} aria-pressed={switches[name]} onClick={() => toggle(name)}><Icon /></button>)}
              </div>
              <div className="cc-media cc-glass">
                <button className="cc-media-art" onClick={() => openApp("music")} aria-label="Open Music">
                  <img src={`${import.meta.env.BASE_URL}music/cover.jpg`} alt="" />
                </button>
                <div className="cc-media-text"><strong>{player.isPlaying ? texts.music.songTitle : "Music"}</strong>
                  <span>{player.isPlaying ? texts.music.songSubtitle : "Not Playing"}</span></div>
                <button className="cc-play" onClick={player.togglePlay} aria-label={player.isPlaying ? "Pause" : "Play"}>
                  {player.isPlaying ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                </button>
              </div>
              <label className="cc-slider cc-glass">
                <span className="cc-slider-fill" style={{ height: `${brightness}%` }} />
                <Sun size={25} /><span className="sr-only">Brightness</span>
                <input type="range" min="25" max="100" value={brightness} onChange={(e) => onBrightness(Number(e.target.value))} />
              </label>
              <label className="cc-slider cc-glass">
                <span className="cc-slider-fill" style={{ height: `${volume}%` }} />
                <Volume2 size={25} /><span className="sr-only">Volume</span>
                <input type="range" min="0" max="100" value={volume} onChange={(e) => onVolume(Number(e.target.value))} />
              </label>
              <button className={`cc-focus cc-glass ${focus ? "active" : ""}`} onClick={() => onFocus(!focus)} aria-pressed={focus}>
                <span><Moon size={23} fill="currentColor" /></span> Focus
              </button>
              {visible.rotation && <button className={`cc-small cc-glass ${switches.rotation ? "active" : ""}`}
                onClick={() => toggle("rotation")} aria-label="Rotation Lock" aria-pressed={switches.rotation}>
                <span className="cc-rotation-icon"><RotateCcw size={25} /><LockKeyhole size={13} /></span>
              </button>}
              {visible.flashlight && <button className={`cc-small cc-glass ${switches.flashlight ? "active" : ""}`}
                onClick={() => toggle("flashlight")} aria-label="Flashlight" aria-pressed={switches.flashlight}><Flashlight size={25} /></button>}
              {visible.photos && <button className="cc-small cc-glass" onClick={() => openApp("photos")} aria-label="Open Photos"><Image size={25} /></button>}
            </div>
            <button className="cc-dismiss" onClick={close} aria-label="Close Control Center"><span /></button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
