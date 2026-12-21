import { ChevronLeft } from "lucide-react";

export default function AppNavigation({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="app-window-header">
      <button className="app-back-button" onClick={onBack} aria-label="Return to Home Screen">
        <ChevronLeft size={22} aria-hidden="true" />
        <span>Home</span>
      </button>
      <h2>{title}</h2>
      <div className="app-header-spacer" aria-hidden="true" />
    </header>
  );
}
