import { createContext, useContext } from "react";
import type { ClueId } from "./config/clues";

export const ClueContext = createContext<{ found: ClueId[]; reveal: (id: ClueId) => void }>({
  found: [], reveal: () => {},
});
export const useClues = () => useContext(ClueContext);
