import { useCallback, useEffect, useState } from "react";
import { storeApps } from "../config/storeApps";

const storageKey = "birthday-store-installed";

function readInstalled(): string[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(data)
      ? [...new Set(data.filter((id): id is string => typeof id === "string" && storeApps.some((app) => app.id === id)))]
      : [];
  } catch { return []; }
}

export function useInstalledApps() {
  const [installed, setInstalled] = useState(readInstalled);
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(installed)); } catch { /* Storage may be unavailable. */ }
  }, [installed]);
  const install = useCallback((id: string) => {
    if (storeApps.some((app) => app.id === id)) {
      setInstalled((old) => old.includes(id) ? old : [...old, id]);
    }
  }, []);
  const uninstall = useCallback((id: string) => {
    setInstalled((old) => old.filter((item) => item !== id));
    const app = storeApps.find((item) => item.id === id);
    try { app?.dataKeys?.forEach((key) => localStorage.removeItem(key)); } catch { /* Storage may be unavailable. */ }
  }, []);
  return { installed, install, uninstall };
}
