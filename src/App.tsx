import { useCallback, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, useReducedMotion } from "motion/react";

import AppShell from "./components/AppShell";
import StatusBar from "./components/StatusBar";
import HomeIndicator from "./components/HomeIndicator";
import ControlCenter from "./components/ControlCenter";

import LockScreen from "./screens/LockScreen";
import HomeScreen from "./screens/HomeScreen";

import MessagesApp from "./apps/MessagesApp";
import GalleryApp from "./apps/GalleryApp";
import MusicApp from "./apps/MusicApp";
import CalendarApp from "./apps/CalendarApp";
import LetterApp from "./apps/LetterApp";
import GiftApp from "./apps/GiftApp";
import { useMusicPlayer } from "./hooks/useMusicPlayer";
import { defaultOrigin, type NavigationMotion } from "./navigationMotion";
import AppTransitionSurface from "./components/AppTransitionSurface";
import AppWindow from "./components/AppWindow";
import { mockApps } from "./config/mockApps";
import SettingsApp from "./apps/SettingsApp";
import AppStoreApp from "./apps/AppStoreApp";
import MapsApp from "./apps/MapsApp";
import TVApp from "./apps/TVApp";
import StoreAppExperience from "./apps/StoreAppExperience";
import { storeApps } from "./config/storeApps";
import { useInstalledApps } from "./hooks/useInstalledApps";
import { useLauncherSettings } from "./hooks/useLauncherSettings";
import AppManagementDialog, { type AppManagement } from "./components/AppManagementDialog";

type Screen =
  | {
    type: "lock";
  }
  | {
    type: "home";
  }
  | {
    type: "app";
    appId: string;
  };

export default function App() {
  const [screen, setScreen] = useState<Screen>({
    type: "lock",
  });

  const [ccOpen, setCcOpen] = useState(false);
  const controlStart = useRef<number | null>(null);
  const closeControlCenter = useCallback(() => setCcOpen(false), []);
  const launcher = useLauncherSettings();
  const store = useInstalledApps();
  const hiddenApps = launcher.settings.hiddenApps.filter((id) => store.installed.includes(id));
  const [appManagement, setAppManagement] = useState<AppManagement | null>(null);
  const closeAppManagement = useCallback(() => setAppManagement(null), []);
  const hideApp = (id: string) => {
    if (store.installed.includes(id) && !hiddenApps.includes(id)) launcher.update("hiddenApps", [...hiddenApps, id]);
  };
  const restoreApp = (id: string) => launcher.update("hiddenApps", launcher.settings.hiddenApps.filter((app) => app !== id));
  const deleteApp = (id: string) => { store.uninstall(id); restoreApp(id); };
  const { brightness, volume, focus } = launcher.settings;
  const setBrightness = (value: number) => launcher.update("brightness", value);
  const setVolume = (value: number) => launcher.update("volume", value);
  const setFocus = (value: boolean) => launcher.update("focus", value);
  const player = useMusicPlayer(volume);
  const [selectedPhotoId, setSelectedPhotoId] = useState<number | undefined>();
  const systemReducedMotion = useReducedMotion();
  const reduceMotion = launcher.settings.reduceMotion || systemReducedMotion;
  const [navigation, setNavigation] = useState<Omit<NavigationMotion, "reduced">>({ mode: "launch", origin: defaultOrigin });
  const mockApp = screen.type === "app" ? mockApps.find((app) => app.id === screen.appId && app.id !== "settings" && app.id !== "app-store" && app.id !== "maps" && app.id !== "tv") : undefined;
  const installedApp = screen.type === "app"
    ? storeApps.find((app) => app.id === screen.appId && store.installed.includes(app.id)) : undefined;

  const iconOrigin = (rect?: DOMRect) => {
    const phone = document.querySelector(".phone-interface")?.getBoundingClientRect();
    return rect && phone && phone.width && phone.height ? {
      x: rect.left + rect.width / 2 - (phone.left + phone.width / 2),
      y: rect.top + rect.height / 2 - (phone.top + phone.height / 2),
      scaleX: rect.width / phone.width,
      scaleY: rect.height / phone.height,
    } : defaultOrigin;
  };

  const goHome = () => {
    if (screen.type === "app") {
      const icon = document.querySelector(`[data-app-id="${CSS.escape(screen.appId)}"] .app-icon`);
      setNavigation({ mode: "home", origin: navigation.mode === "launch" ? navigation.origin : iconOrigin(icon?.getBoundingClientRect()) });
    }
    setScreen({
      type: "home",
    });
  };

  const openApp = (appId: string, rect?: DOMRect, photoId?: number) => {
    setSelectedPhotoId(photoId);
    setNavigation({ mode: screen.type === "app" ? "switch" : "launch", origin: iconOrigin(rect) });
    setScreen({
      type: "app",
      appId,
    });
  };

  return (
    <MotionConfig reducedMotion={launcher.settings.reduceMotion ? "always" : "user"}>
    <AppShell appearance={launcher.appearance} reduceMotion={launcher.settings.reduceMotion}
      showBadges={launcher.settings.showBadges} wallpaperDim={launcher.settings.wallpaperDim}>
      {player.audio}
      {screen.type !== "lock" && (
        <button className="cc-trigger" aria-label="Open Control Center"
          disabled={ccOpen}
          onClick={() => setCcOpen(true)}
          onPointerDown={(event) => {
            controlStart.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={(event) => {
            if (controlStart.current !== null && event.clientY - controlStart.current > 30) setCcOpen(true);
            controlStart.current = null;
          }}
          onPointerCancel={() => { controlStart.current = null; }} />
      )}

      <StatusBar player={player} onOpenMusic={screen.type === "lock" ? undefined : () => {
        if (screen.type !== "app" || screen.appId !== "music") openApp("music");
      }} />

      <ControlCenter
        isOpen={ccOpen}
        player={player}
        switches={launcher.settings.switches}
        onSwitches={launcher.setSwitches}
        onClose={closeControlCenter}
        brightness={brightness}
        onBrightness={setBrightness}
        volume={volume}
        onVolume={setVolume}
        focus={focus}
        onFocus={setFocus}
        onOpenApp={openApp}
      />
      <div className={`system-shade ${focus ? "system-focus-active" : ""}`}
        style={{ opacity: (100 - brightness) / 100 * 0.8 }} aria-hidden="true" />

      <AnimatePresence custom={{ ...navigation, reduced: Boolean(reduceMotion) }}>
        {screen.type === "lock" && (
          <LockScreen
            key="lock"
            onUnlock={() => {
              setScreen({
                type: "home",
              });
            }}
          />
        )}

        {screen.type !== "lock" && (
          <HomeScreen
            key="home"
            player={player}
            installedApps={store.installed}
            hiddenApps={hiddenApps}
            onRemoveApp={(id) => setAppManagement({ type: "remove", id })}
            onManageHidden={() => setAppManagement({ type: "hidden" })}
            onOpenApp={openApp}
            active={screen.type === "home" && !ccOpen}
          />
        )}

        {screen.type === "app" && (
          <AppTransitionSurface
            key={screen.appId}
            navigation={{ ...navigation, reduced: Boolean(reduceMotion) }}
            blocked={ccOpen}
          >
        {screen.type === "app" &&
          screen.appId === "messages" && (
            <MessagesApp
              key="messages"
              onBack={goHome}
              onContinue={() => {
                openApp("photos");
              }}
            />
          )}

        {screen.type === "app" &&
          screen.appId === "photos" && (
            <GalleryApp
              key="gallery"
              initialItemId={selectedPhotoId}
              onBack={goHome}
              onContinue={() => {
                openApp("music");
              }}
            />
          )}


        {screen.type === "app" &&
          screen.appId === "music" && (
            <MusicApp
              key="music"
              player={player}
              onBack={goHome}
              onContinue={() => {
                openApp("moments");
              }}
            />
          )}

        {screen.type === "app" &&
          (screen.appId === "moments" ||
            screen.appId === "memories") && (
            <CalendarApp
              key="calendar"
              onContinue={() => {
                openApp("letter");
              }}
            />
          )}

        {screen.type === "app" &&
          (screen.appId === "letter" ||
            screen.appId === "notes") && (
            <LetterApp
              key="letter"
              onBack={goHome}
              onContinue={() => {
                openApp("gift");
              }}
            />
          )}

        {screen.type === "app" &&
          screen.appId === "gift" && (
            <GiftApp
              key="gift"
              onBack={goHome}
              onRestart={() => {
                setNavigation({ mode: "reset", origin: defaultOrigin });
                setScreen({ type: "lock" });
              }}
            />
          )}
        {mockApp && (
          <AppWindow title={mockApp.name} onBack={goHome}>
            <p>This app is a preview.</p>
          </AppWindow>
        )}
        {screen.type === "app" && screen.appId === "settings" && (
          <SettingsApp launcher={launcher} brightness={brightness} onBrightness={setBrightness}
            volume={volume} onVolume={setVolume} focus={focus} onFocus={setFocus} />
        )}
        {screen.type === "app" && screen.appId === "app-store" &&
          <AppStoreApp installed={store.installed} onInstall={store.install} onOpenApp={openApp} />}
        {screen.type === "app" && screen.appId === "maps" && <MapsApp />}
        {screen.type === "app" && screen.appId === "tv" && <TVApp onBack={goHome} />}
        {installedApp && <StoreAppExperience key={installedApp.id} app={installedApp} onBack={goHome} />}
          </AppTransitionSurface>
        )}
      </AnimatePresence>

      {appManagement && <AppManagementDialog mode={appManagement} hidden={hiddenApps}
        installed={store.installed} onClose={closeAppManagement} onHide={hideApp}
        onDelete={deleteApp} onRestore={restoreApp} />}

      <HomeIndicator onHome={screen.type === "app" && !ccOpen ? goHome : undefined} />
    </AppShell>
    </MotionConfig>
  );
}
