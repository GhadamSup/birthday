import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import "./fonts.css";
import "./styles.css";
import "./launcher.css";
import "./system.css";
import "./app-interiors.css";
import "./app-foundation.css";
import "./app-glass.css";
import "./messages.css";
import "./photos.css";
import "./music.css";
import "./notes.css";
import "./memories.css";
import "./calendar.css";
import "./gift.css";
import "./island-music.css";
import "./control-center.css";
import "./widgets.css";
import "./home-layout.css";
import "./settings.css";
import "./app-store.css";
import "./maps.css";
import "./tv.css";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import ClueProvider from "./components/ClueProvider";
import "./clues.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <ClueProvider><App /></ClueProvider>
      </ErrorBoundary>
    </MotionConfig>
  </StrictMode>
);
