import { useEffect, useState } from "react";
import { BatteryFull, Wifi } from "lucide-react";

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
  });
}

export default function StatusBar() {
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

      <div className="dynamic-island" />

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