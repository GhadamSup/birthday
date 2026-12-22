import { useEffect, useRef, useState } from "react";
import { ChevronUp, Heart, LockKeyhole } from "lucide-react";
import { animate, motion, useIsPresent, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { texts } from "../config/texts";

interface LockScreenProps {
  onUnlock: () => void;
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false });
}

export default function LockScreen({ onUnlock }: LockScreenProps) {
  const [now, setNow] = useState(() => new Date());
  const gesture = useRef<{ id: number; y: number } | null>(null);
  const moved = useRef(false);
  const dragY = useMotionValue(0);
  const reducedMotion = useReducedMotion();
  const isPresent = useIsPresent();
  const fade = useTransform(dragY, [-160, -40, 0], [0, 0.7, 1]);
  const scale = useTransform(dragY, [-160, 0], [0.95, 1]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(interval);
  }, []);

  const resetGesture = () => {
    gesture.current = null;
    animate(dragY, 0, { duration: 0.25, ease: "easeOut" });
  };

  return (
    <motion.section
      className="lock-screen"
      inert={!isPresent}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
      aria-label="Lock screen"
      onPointerDown={(event) => {
        if (event.button !== 0 || gesture.current) return;
        dragY.stop();
        moved.current = false;
        gesture.current = { id: event.pointerId, y: event.clientY };
        (event.target as Element).setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (gesture.current?.id !== event.pointerId) return;
        const delta = event.clientY - gesture.current.y;
        if (Math.abs(delta) > 10) moved.current = true;
        if (!reducedMotion) dragY.set(Math.max(-160, Math.min(0, delta)));
      }}
      onPointerUp={(event) => {
        if (gesture.current?.id !== event.pointerId) return;
        const distance = gesture.current.y - event.clientY;
        gesture.current = null;
        if (distance > 80) {
          moved.current = true;
          onUnlock();
        } else {
          resetGesture();
        }
      }}
      onPointerCancel={resetGesture}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04, filter: "blur(8px)" }}
      transition={{ duration: reducedMotion ? 0.12 : 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div className="lock-content" style={{ opacity: fade, y: dragY }}>
        <LockKeyhole className="lock-state-icon" size={19} aria-hidden="true" />
        <div className="lock-date">{formatDate(now)}</div>
        <motion.time className="lock-clock" dateTime={now.toISOString()} style={{ scale }}>
          {formatTime(now)}
        </motion.time>
        <div className="notification">
          <div className="notification-icon" aria-hidden="true"><Heart size={17} fill="currentColor" /></div>
          <div className="notification-content">
            <div className="notification-header">
              <span>{texts.lockScreen.notificationFrom}</span>
              <span>{texts.lockScreen.notificationTime}</span>
            </div>
            <strong>{texts.lockScreen.notificationTitle}</strong>
            <p>{texts.lockScreen.notificationBody}</p>
          </div>
        </div>
      </motion.div>

      <button className="unlock-area" aria-label={texts.lockScreen.unlockAriaLabel}
        onClick={(event) => { if (event.detail === 0 || !moved.current) onUnlock(); }}>
        <span className="unlock-arrow" aria-hidden="true"><ChevronUp size={24} /></span>
        <span>Swipe up or tap</span>
      </button>
    </motion.section>
  );
}
