import { useState } from "react";
import {
  Airplay,
  Bluetooth,
  Moon,
  Sun,
  Volume2,
  Flashlight,
  Calculator,
  Camera,
  Timer,
  Music,
  Wifi,
  Heart,
  X,
  Radio,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { texts } from "../config/texts";

interface ControlCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ControlCenter({
  isOpen,
  onClose,
}: ControlCenterProps) {
  const [brightness, setBrightness] = useState(75);
  const [volume, setVolume] = useState(50);
  const [birthdayMode, setBirthdayMode] =
    useState(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="cc-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="cc-panel"
            initial={{
              opacity: 0,
              scale: 0.85,
              y: -30,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.9,
              y: -20,
            }}
            transition={{
              duration: 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="cc-close"
              onClick={onClose}
              aria-label={texts.controlCenter.closeAriaLabel}
            >
              <X size={12} />
            </button>

            {/* Row 1: Connectivity + Music */}
            <div className="cc-row">
              <div className="cc-connectivity-grid">
                <button className="cc-toggle cc-toggle-on">
                  <Airplay size={16} />
                  <span className="cc-toggle-label">
                    {texts.controlCenter.toggles.airplay}
                  </span>
                </button>
                <button className="cc-toggle cc-toggle-on">
                  <Wifi size={16} />
                  <span className="cc-toggle-label">
                    {texts.controlCenter.toggles.wifi}
                  </span>
                </button>
                <button className="cc-toggle cc-toggle-on">
                  <Bluetooth size={16} />
                  <span className="cc-toggle-label">
                    {texts.controlCenter.toggles.bluetooth}
                  </span>
                </button>
                <button className="cc-toggle">
                  <Moon size={16} />
                  <span className="cc-toggle-label">
                    {texts.controlCenter.toggles.focus}
                  </span>
                </button>
              </div>

              <div className="cc-music-block">
                <div className="cc-music-art">
                  <Music size={18} />
                </div>
                <div className="cc-music-text">
                  <span className="cc-music-title">
                    {texts.controlCenter.musicTitle}
                  </span>
                  <span className="cc-music-sub">
                    {texts.controlCenter.musicSubtitle}
                  </span>
                </div>
                <div className="cc-music-controls">
                  <button>⏮</button>
                  <button>▶</button>
                  <button>⏭</button>
                </div>
              </div>
            </div>

            {/* Row 2: Brightness + Volume sliders */}
            <div className="cc-row cc-sliders-row">
              <div className="cc-vertical-slider">
                <Sun size={14} />
                <div className="cc-vslider-track">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={brightness}
                    onChange={(e) =>
                      setBrightness(
                        Number(e.target.value),
                      )
                    }
                    className="cc-vslider-input"
                    aria-label={texts.controlCenter.brightnessAriaLabel}
                  />
                  <div
                    className="cc-vslider-fill"
                    style={{
                      height: `${brightness}%`,
                    }}
                  />
                </div>
              </div>

              <div className="cc-vertical-slider">
                <Volume2 size={14} />
                <div className="cc-vslider-track">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={volume}
                    onChange={(e) =>
                      setVolume(
                        Number(e.target.value),
                      )
                    }
                    className="cc-vslider-input"
                    aria-label={texts.controlCenter.volumeAriaLabel}
                  />
                  <div
                    className="cc-vslider-fill"
                    style={{
                      height: `${volume}%`,
                    }}
                  />
                </div>
              </div>

              {/* Birthday mode tile */}
              <button
                className={`cc-square-toggle ${birthdayMode ? "cc-square-on" : ""}`}
                onClick={() =>
                  setBirthdayMode((v) => !v)
                }
              >
                <Heart
                  size={22}
                  fill={
                    birthdayMode
                      ? "currentColor"
                      : "none"
                  }
                />
                {birthdayMode && (
                  <span className="cc-square-label">
                    On
                  </span>
                )}
              </button>

              <button className="cc-square-toggle">
                <Radio size={22} />
              </button>
            </div>

            {/* Birthday message */}
            <motion.div
              className="cc-message-pill"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {texts.controlCenter.message}
            </motion.div>

            {/* Row 3: Bottom tools */}
            <div className="cc-row cc-tools-row">
              <button className="cc-tool-btn">
                <Flashlight size={20} />
              </button>
              <button className="cc-tool-btn">
                <Timer size={20} />
              </button>
              <button className="cc-tool-btn">
                <Calculator size={20} />
              </button>
              <button className="cc-tool-btn">
                <Camera size={20} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
