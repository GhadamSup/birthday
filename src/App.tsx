import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import AppShell from "./components/AppShell";
import StatusBar from "./components/StatusBar";
import HomeIndicator from "./components/HomeIndicator";
import ControlCenter from "./components/ControlCenter";

import LockScreen from "./screens/LockScreen";
import HomeScreen from "./screens/HomeScreen";

import MessagesApp from "./apps/MessagesApp";
import GalleryApp from "./apps/GalleryApp";
import MusicApp from "./apps/MusicApp";
import MomentsApp from "./apps/MomentsApp";
import LetterApp from "./apps/LetterApp";
import GiftApp from "./apps/GiftApp";
import { useMusicPlayer } from "./hooks/useMusicPlayer";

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
  const [brightness, setBrightness] = useState(100);
  const [volume, setVolume] = useState(50);
  const player = useMusicPlayer(volume);
  const [focus, setFocus] = useState(false);
  const [selectedPhotoId, setSelectedPhotoId] = useState<number | undefined>();
  const [origin, setOrigin] = useState({ x: 0, y: 0, scaleX: 0.16, scaleY: 0.16 });
  const reduceMotion = useReducedMotion();
  const goHome = () => {
    setScreen({
      type: "home",
    });
  };

  const openApp = (appId: string, rect?: DOMRect, photoId?: number) => {
    setSelectedPhotoId(photoId);
    const phone = document.querySelector(".phone-interface")?.getBoundingClientRect();
    setOrigin(rect && phone ? {
      x: rect.left + rect.width / 2 - (phone.left + phone.width / 2),
      y: rect.top + rect.height / 2 - (phone.top + phone.height / 2),
      scaleX: rect.width / phone.width,
      scaleY: rect.height / phone.height,
    } : { x: 0, y: 0, scaleX: 0.16, scaleY: 0.16 });
    setScreen({
      type: "app",
      appId,
    });
  };

  return (
    <AppShell>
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

      <StatusBar />

      <ControlCenter
        isOpen={ccOpen}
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

      <AnimatePresence>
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
            onOpenApp={openApp}
            active={screen.type === "home" && !ccOpen}
          />
        )}

        {screen.type === "app" && (
          <motion.div
            key={screen.appId}
            className="app-launch-surface"
            inert={ccOpen}
            aria-hidden={ccOpen || undefined}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0.8, ...origin, borderRadius: 60 }}
            animate={{ opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, ...origin, borderRadius: 60 }}
            transition={{ duration: reduceMotion ? 0.12 : 0.38, ease: [0.22, 1, 0.36, 1] }}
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
            <MomentsApp
              key="moments"
              onBack={goHome}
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
                setScreen({ type: "lock" });
              }}
            />
          )}
          </motion.div>
        )}
      </AnimatePresence>

      <HomeIndicator onHome={screen.type === "app" && !ccOpen ? goHome : undefined} />
    </AppShell>
  );
}
