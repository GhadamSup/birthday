import type { CSSProperties, ReactNode } from "react";

interface AppShellProps {
  children: ReactNode;
  appearance: "light" | "dark";
  reduceMotion: boolean;
  showBadges: boolean;
  wallpaperDim: number;
}

export default function AppShell({ children, appearance, reduceMotion, showBadges, wallpaperDim }: AppShellProps) {
  return (
    <main className="app-shell">
      <div className="liquid-background" aria-hidden="true">
        <div className="liquid-orb orb-purple" />
        <div className="liquid-orb orb-blue" />
        <div className="liquid-orb orb-pink" />
        <div className="liquid-orb orb-gold" />

        <div className="background-noise" />
      </div>

      <div className="phone-interface" data-appearance={appearance} data-reduce-motion={reduceMotion || undefined}
        data-hide-badges={!showBadges || undefined}
        style={{ "--wallpaper-shade": `linear-gradient(rgb(0 0 0 / ${wallpaperDim}%), rgb(0 0 0 / ${wallpaperDim}%))` } as CSSProperties}>
        {children}
      </div>
    </main>
  );
}
