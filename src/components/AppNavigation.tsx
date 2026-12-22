import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

export default function AppNavigation({ title, onBack, compact = true, center }: { title: string; onBack: () => void; compact?: boolean; center?: ReactNode }) {
  return (
    <header className={`app-window-header ${compact ? "app-title-compact" : ""}`}>
      <button className="app-back-button" onClick={onBack} aria-label="Return to Home Screen">
        <ChevronLeft size={22} aria-hidden="true" />
        <span>Home</span>
      </button>
      {center ?? <h2 aria-hidden={!compact}>{title}</h2>}
      <div className="app-header-spacer" aria-hidden="true" />
    </header>
  );
}
