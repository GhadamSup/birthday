import { useCallback, useEffect, useState } from "react";

export type Appearance = "light" | "dark" | "system";
export type DeviceSwitches = Record<"airplane" | "wifi" | "bluetooth" | "cellular" | "rotation" | "flashlight", boolean>;

export interface LauncherSettings {
  appearance: Appearance;
  reduceMotion: boolean;
  showBadges: boolean;
  wallpaperDim: number;
  brightness: number;
  volume: number;
  focus: boolean;
  hiddenApps: string[];
  switches: DeviceSwitches;
}

const defaults: LauncherSettings = {
  appearance: "dark",
  reduceMotion: false,
  showBadges: true,
  wallpaperDim: 22,
  brightness: 100,
  volume: 50,
  focus: false,
  hiddenApps: [],
  switches: { airplane: false, wifi: true, bluetooth: true, cellular: true, rotation: false, flashlight: false },
};
const storageKey = "birthday-launcher-settings";

export function useLauncherSettings() {
  const [settings, setSettings] = useState<LauncherSettings>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}") as Partial<LauncherSettings>;
      return {
        ...defaults, ...saved,
        appearance: ["light", "dark", "system"].includes(saved.appearance ?? "") ? saved.appearance! : defaults.appearance,
        wallpaperDim: Math.max(0, Math.min(70, Number(saved.wallpaperDim ?? defaults.wallpaperDim) || 0)),
        switches: { ...defaults.switches, ...saved.switches },
      };
    } catch { return defaults; }
  });
  const [systemDark, setSystemDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const change = () => setSystemDark(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch { /* Storage may be unavailable. */ }
  }, [settings]);

  const update = useCallback(<K extends keyof LauncherSettings>(key: K, value: LauncherSettings[K]) => {
    setSettings((old) => ({ ...old, [key]: value }));
  }, []);
  const setSwitches = useCallback((value: DeviceSwitches | ((old: DeviceSwitches) => DeviceSwitches)) => {
    setSettings((old) => ({ ...old, switches: typeof value === "function" ? value(old.switches) : value }));
  }, []);
  const appearance = settings.appearance === "system" ? (systemDark ? "dark" : "light") : settings.appearance;
  return { settings, update, setSwitches, appearance };
}
