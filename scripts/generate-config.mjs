// Generates the data-only config files from src/config/settings.yaml.
// Run automatically via `npm run predev` / `npm run prebuild`; `npm run generate` to run manually.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { load } from "js-yaml";

const dir = path.join(import.meta.dirname, "..", "src", "config");
const cfg = load(readFileSync(path.join(dir, "settings.yaml"), "utf8"));

const banner = "// AUTO-GENERATED from src/config/settings.yaml — do not edit by hand.\n";
const emit = (file, content) => writeFileSync(path.join(dir, file), banner + content);

// texts.ts
emit("texts.ts", `export const texts = ${JSON.stringify(cfg.texts, null, 2)} as const;

export type Texts = typeof texts;
`);

// spaceCode.ts
const code = String(cfg.metadata?.birthdayCode ?? "");
const tv = cfg.metadata?.tvPasscode ?? code;
emit(
  "spaceCode.ts",
  `export const BIRTHDAY_CODE = ${JSON.stringify(code)};
export const TV_PASSCODE = ${JSON.stringify(tv)};
`,
);

// birthday.ts
const birthday = cfg.metadata?.birthday ?? null;
emit(
  "birthday.ts",
  `export type Birthday = { month: number; day: number; year?: number };

export const configuredBirthday: Birthday | null = ${birthday ? JSON.stringify(birthday) : "null"};
`,
);

// clues.ts — the code's digits are revealed one per clue, so lengths must match
const clues = cfg.metadata?.clues ?? [];
if (code.length !== clues.length) {
  throw new Error(
    `settings.yaml: birthdayCode has ${code.length} digit(s) but ${clues.length} clue(s) are defined — keep them in sync.`,
  );
}
emit(
  "clues.ts",
  `import { BIRTHDAY_CODE } from "./spaceCode";

export const clues = ${JSON.stringify(clues, null, 2)} as const;

export type ClueId = typeof clues[number]["id"];
export const clueIndex = (id: ClueId) => clues.findIndex((clue) => clue.id === id);
export const clueDigit = (id: ClueId) => BIRTHDAY_CODE[clueIndex(id)];
`,
);

// mapPlaces.ts
emit(
  "mapPlaces.ts",
  `export interface MapPlace {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lon: number;
}

export const mapPlaces: MapPlace[] = ${JSON.stringify(cfg.places ?? [], null, 2)};
`,
);

console.log(`Generated 5 config files from settings.yaml (${clues.length} clues, ${cfg.places?.length ?? 0} places).`);
