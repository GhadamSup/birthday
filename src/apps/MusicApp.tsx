import { useState } from "react";
import { Heart, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import AppWindow from "../components/AppWindow";
import AppAction from "../components/AppAction";
import { texts } from "../config/texts";
import type { MusicPlayer } from "../hooks/useMusicPlayer";

interface MusicAppProps {
  onBack: () => void;
  onContinue: () => void;
  player: MusicPlayer;
}

function formatTime(time: number) {
  if (!Number.isFinite(time)) return "0:00";
  const seconds = Math.floor(Math.max(0, time));
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, "0")}`;
}

export default function MusicApp({ onBack, onContinue, player }: MusicAppProps) {
  const [liked, setLiked] = useState(false);
  const reducedMotion = useReducedMotion();
  const { isPlaying, progress, duration, togglePlay, seek, error } = player;
  const percent = duration > 0 ? Math.min(100, progress / duration * 100) : 0;

  return (
    <AppWindow title="Music" onBack={onBack} className="music-window"
      navigationCenter={<span className="now-playing-label">Now Playing</span>}>
      <div className="now-playing">
        <motion.div className="now-playing-art"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: .96 }}
          animate={{ opacity: 1, scale: 1 }} transition={{ duration: .3 }}>
          <img src={`${import.meta.env.BASE_URL}music/cover.jpg`} alt="Album cover" />
        </motion.div>

        <div className="now-playing-details">
          <div><h1>{texts.music.songTitle}</h1><p>{texts.music.songSubtitle}</p></div>
          <button className="now-playing-like" onClick={() => setLiked(!liked)}
            aria-label={texts.music.likeAriaLabel} aria-pressed={liked}>
            <Heart size={22} fill={liked ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="now-playing-scrubber">
          <input type="range" min="0" max={duration || 1} step=".1" value={Math.min(progress, duration || 1)}
            disabled={!duration} aria-label={texts.music.progressAriaLabel}
            aria-valuetext={`${formatTime(progress)} of ${formatTime(duration)}`}
            style={{ "--progress": `${percent}%` } as React.CSSProperties}
            onChange={(event) => seek(Number(event.target.value))} />
          <div className="now-playing-times" aria-hidden="true">
            <span>{formatTime(progress)}</span><span>−{formatTime(duration - progress)}</span>
          </div>
        </div>

        <div className="now-playing-controls">
          <button aria-label="Rewind 10 seconds" disabled={!duration} onClick={() => seek(progress - 10)}><RotateCcw size={25} /></button>
          <button className="now-playing-play" onClick={togglePlay}
            aria-label={isPlaying ? texts.music.pauseAriaLabel : texts.music.playAriaLabel}>
            {isPlaying ? <Pause size={34} fill="currentColor" /> : <Play size={34} fill="currentColor" />}
          </button>
          <button aria-label="Fast forward 10 seconds" disabled={!duration} onClick={() => seek(progress + 10)}><RotateCw size={25} /></button>
        </div>
        {error && <p role="status">Unable to play the song. Please try again.</p>}
        <AppAction className="music-next" onClick={onContinue}>{texts.music.continue}</AppAction>
      </div>
    </AppWindow>
  );
}
