import { useEffect, useRef, useState } from "react";
import { Heart, LockKeyhole } from "lucide-react";
import {
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";

import { texts } from "../config/texts";

interface LockScreenProps {
  onUnlock: () => void;
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  });
}

export default function LockScreen({
  onUnlock,
}: LockScreenProps) {
  const [now, setNow] = useState(() => new Date());
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const dragY = useMotionValue(0);

  const fade = useTransform(
    dragY,
    [-160, -40, 0],
    [0, 0.7, 1]
  );

  const scale = useTransform(
    dragY,
    [-160, 0],
    [0.92, 1]
  );

  return (
    <motion.section
      className="lock-screen"
      onTouchStart={(event) => { touchStart.current = event.touches[0].clientY; }}
      onTouchEnd={(event) => {
        if (touchStart.current !== null && touchStart.current - event.changedTouches[0].clientY > 85) {
          onUnlock();
        }
        touchStart.current = null;
      }}
      onTouchCancel={() => { touchStart.current = null; }}
      initial={{
        opacity: 0,
        scale: 1.03,
      }}
      animate={{
        opacity: 1,
        scale: 1,
      }}
      exit={{
        opacity: 0,
        scale: 1.04,
        filter: "blur(12px)",
      }}
      transition={{
        duration: 0.55,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <motion.div
        className="lock-content"
        style={{ opacity: fade }}
      >
        <LockKeyhole className="lock-state-icon" size={19} aria-hidden="true" />
        <div className="lock-date">
          {formatDate(now)}
        </div>

        <motion.div
          className="lock-clock"
          style={{ scale }}
        >
          {formatTime(now)}
        </motion.div>

        <div className="notification glass">
          <div className="notification-icon">
            <Heart
              size={17}
              fill="currentColor"
            />
          </div>

          <div className="notification-content">
            <div className="notification-header">
              <span>{texts.lockScreen.notificationFrom}</span>
              <span>{texts.lockScreen.notificationTime}</span>
            </div>

            <strong>
              {texts.lockScreen.notificationTitle}
            </strong>

            <p>
              {texts.lockScreen.notificationBody}
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="unlock-area"
        tabIndex={0}
        role="button"
        aria-label={texts.lockScreen.unlockAriaLabel}
        onClick={onUnlock}
        drag="y"
        dragConstraints={{
          top: -170,
          bottom: 0,
        }}
        dragElastic={0.12}
        style={{ y: dragY }}
        onDragEnd={(_, info) => {
          if (
            info.offset.y < -80 ||
            info.velocity.y < -500
          ) {
            onUnlock();
          }
        }}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" ||
            event.key === " "
          ) {
            event.preventDefault();
            onUnlock();
          }
        }}
      >
        <div className="unlock-arrow">
          ↑
        </div>

        <span>
          {texts.lockScreen.unlockHint}
        </span>

        <LockKeyhole size={14} />
      </motion.div>
    </motion.section>
  );
}
