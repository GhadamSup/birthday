import type { ReactNode } from "react";

import AppNavigation from "./AppNavigation";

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
      <AppNavigation title={title} onBack={onBack} />

      <div className="app-window-content" role="region" aria-label={`${title} content`} tabIndex={0}>
        {children}
      </div>
    </section>
  );
}
