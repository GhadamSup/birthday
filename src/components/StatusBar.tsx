import { useEffect, useRef, useState } from "react";
import { BatteryFull, Heart, Sparkles, Wifi } from "lucide-react";

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  });
}

export default function StatusBar() {
  const [islandStep, setIslandStep] = useState<0 | 1 | 2 | 3>(0);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  const tapIsland = () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    const next = islandStep === 3 ? 0 : (islandStep + 1) as 1 | 2 | 3;
    setIslandStep(next);
    if (next !== 0) {
      resetTimer.current = setTimeout(() => setIslandStep(0), next === 3 ? 4500 : 1800);
    }
  };

  const [time, setTime] = useState(() =>
    formatTime(new Date()),
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(formatTime(new Date()));
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="status-bar">
      <span className="status-time">{time}</span>

      <button
        type="button"
        className={`dynamic-island island-step-${islandStep}`}
        aria-label={islandStep === 3 ? "Close birthday surprise" : "Dynamic Island"}
        onClick={tapIsland}
      >
        {islandStep > 0 && (
          <span className="island-heart" key={islandStep} aria-hidden="true">
            <Heart size={islandStep === 3 ? 22 : 15} fill="currentColor" />
          </span>
        )}
        {islandStep === 3 && (
          <span className="island-message" aria-hidden="true">
            <strong>You found a little secret</strong>
            <span><Sparkles size={12} /> Made with love</span>
          </span>
        )}
      </button>
      <span className="island-announcement" role="status">
        {islandStep === 3 ? "You found a little secret. Made with love." : ""}
      </span>

      <div className="status-icons">
        <div className="signal-bars" aria-label="Signal strength">
          <span className="signal-bar" style={{ height: 4 }} />
          <span className="signal-bar" style={{ height: 7 }} />
          <span className="signal-bar" style={{ height: 10 }} />
          <span className="signal-bar" style={{ height: 13 }} />
        </div>
        <Wifi size={14} strokeWidth={2.3} />
        <BatteryFull size={18} strokeWidth={2.3} />
      </div>
    </header>
  );
}
