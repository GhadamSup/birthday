import { useCallback, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";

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
  const touchStartY = useRef(0);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    },
    [],
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const dy =
        e.changedTouches[0].clientY - touchStartY.current;
      const touchX = e.changedTouches[0].clientX;
      const screenWidth = window.innerWidth;

      if (
        dy > 50 &&
        touchX > screenWidth * 0.6 &&
        screen.type !== "lock"
      ) {
        setCcOpen(true);
      }
    },
    [screen.type],
  );

  const goHome = () => {
    setScreen({
      type: "home",
    });
  };

  const openApp = (appId: string) => {
    setScreen({
      type: "app",
      appId,
    });
  };

  return (
    <AppShell>
      <div
        className="cc-trigger"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={() => {
          if (screen.type !== "lock") {
            setCcOpen(true);
          }
        }}
      />

      <StatusBar />

      <ControlCenter
        isOpen={ccOpen}
        onClose={() => setCcOpen(false)}
      />

      <AnimatePresence mode="wait">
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

        {screen.type === "home" && (
          <HomeScreen
            key="home"
            onOpenApp={openApp}
          />
        )}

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
            />
          )}
      </AnimatePresence>

      <HomeIndicator />
    </AppShell>
  );
}