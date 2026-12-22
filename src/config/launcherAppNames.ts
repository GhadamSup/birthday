import { texts } from "./texts";
import { mockApps } from "./mockApps";
import { storeApps } from "./storeApps";

const names: Record<string, string> = {
  messages: texts.homeScreen.apps.messages,
  photos: texts.homeScreen.apps.photos,
  music: texts.homeScreen.apps.music,
  notes: texts.homeScreen.apps.notes,
  memories: texts.homeScreen.apps.memories,
  gift: texts.homeScreen.apps.gift,
  ...Object.fromEntries(mockApps.map((app) => [app.id, app.name])),
  ...Object.fromEntries(storeApps.map((app) => [app.id, app.name])),
};

export const launcherAppName = (id: string) => names[id] ?? id;
