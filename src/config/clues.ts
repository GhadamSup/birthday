// AUTO-GENERATED from src/config/settings.yaml — do not edit by hand.
import { BIRTHDAY_CODE } from "./spaceCode";

export const clues = [
  {
    "id": "island",
    "hint": "Tap the Dynamic Island three times."
  },
  {
    "id": "flappy",
    "hint": "Play Flappy Bird for four minutes."
  },
  {
    "id": "calendar",
    "hint": "Open the birthday event and tap its gift three times."
  },
  {
    "id": "tv",
    "hint": "Tap the TV emblem five times."
  }
] as const;

export type ClueId = typeof clues[number]["id"];
export const clueIndex = (id: ClueId) => clues.findIndex((clue) => clue.id === id);
export const clueDigit = (id: ClueId) => BIRTHDAY_CODE[clueIndex(id)];
