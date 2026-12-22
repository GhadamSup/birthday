import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ClueContext } from "../clueContext";
import { clues, type ClueId } from "../config/clues";

const key = "birthday-space-clues";
function readClues(): ClueId[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(saved) ? clues.filter((clue) => saved.includes(clue.id)).map((clue) => clue.id) : [];
  } catch { return []; }
}

export default function ClueProvider({ children }: { children: ReactNode }) {
  const [found, setFound] = useState(readClues);
  const reveal = useCallback((id: ClueId) => {
    setFound((old) => old.includes(id) ? old : [...old, id]);
  }, []);
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(found)); } catch { /* Storage may be unavailable. */ }
  }, [found]);
  return <ClueContext.Provider value={{ found, reveal }}>{children}</ClueContext.Provider>;
}
