import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { texts } from "../config/texts";

interface AppWindowProps {
  title: string;
  children: ReactNode;
  onBack: () => void;
}

export default function AppWindow({
  title,
  children,
  onBack,
}: AppWindowProps) {
  return (
    <section
      className="app-window"
    >
      <header className="app-window-header">
        <button
          className="app-back-button glass"
          onClick={onBack}
          aria-label={texts.appWindow.backAriaLabel}
        >
          <ArrowLeft size={18} />
        </button>

        <h2>{title}</h2>

        <div className="app-header-spacer" />
      </header>

      <div className="app-window-content">
        {children}
      </div>
    </section>
  );
}
