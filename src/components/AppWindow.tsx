import { useState, type ReactNode } from "react";

import AppNavigation from "./AppNavigation";

interface AppWindowProps {
  title: string;
  children: ReactNode;
  onBack: () => void;
  navigationCenter?: ReactNode;
  footer?: ReactNode;
  className?: string;
  onContentScroll?: (element: HTMLDivElement) => void;
}

export default function AppWindow({
  title,
  children,
  onBack,
  navigationCenter,
  footer,
  className = "",
  onContentScroll,
}: AppWindowProps) {
  const [compactTitle, setCompactTitle] = useState(false);

  return (
    <section
      className={`app-window ${className}`}
    >
      <AppNavigation title={title} onBack={onBack} compact={compactTitle} center={navigationCenter} />

      <div className="app-window-content" role="region" aria-label={`${title} content`} tabIndex={0}
        onScroll={(event) => {
          setCompactTitle(event.currentTarget.scrollTop > 38);
          onContentScroll?.(event.currentTarget);
        }}>
        {!navigationCenter && <h1 className="app-large-title">{title}</h1>}
        {children}
      </div>
      {footer}
    </section>
  );
}
