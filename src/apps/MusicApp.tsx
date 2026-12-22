import { useState } from "react";
import { FastForward, Heart, Pause, Play, Rewind } from "lucide-react";
import { motion } from "motion/react";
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
  return `${Math.floor(time / 60)}:${Math.floor(time % 60).toString().padStart(2, "0")}`;
}

export default function MusicApp({ onBack, onContinue, player }: MusicAppProps) {
  const [liked, setLiked] = useState(false);
  const { isPlaying, progress, duration, togglePlay, seek, error } = player;

  return (
    <AppWindow title="Music" onBack={onBack}>
      <div className="music-app">
        <motion.div className={`music-art ${isPlaying ? "music-art-playing" : ""}`}
          initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }}>
          <img src={`${import.meta.env.BASE_URL}music/cover.jpg`} alt="Album cover" />
          <div className="music-art-glow" />
        </motion.div>
        <div className="music-info">
          <div><h1>{texts.music.songTitle}</h1><p>{texts.music.songSubtitle}</p></div>
          <button className={`music-like ${liked ? "music-liked" : ""}`}
            onClick={() => setLiked((value) => !value)}
            aria-label={texts.music.likeAriaLabel} aria-pressed={liked}>
            <Heart size={21} fill={liked ? "currentColor" : "none"} />
          </button>
        </div>
        <div className="music-progress">
          {duration > 0 ? (
            <input type="range" min="0" max={duration} step="0.1" value={progress}
              onChange={(event) => seek(Number(event.target.value))}
              aria-label={texts.music.progressAriaLabel} />
          ) : <div className="music-progress-loading" />}
          <div className="music-times"><span>{formatTime(progress)}</span><span>{formatTime(duration)}</span></div>
          {error && <p role="status">Unable to play the song. Please try again.</p>}
        </div>
        <div className="music-controls">
          <button aria-label="Rewind 10 seconds" disabled={!duration} onClick={() => seek(progress - 10)}><Rewind size={21} /></button>
          <button className="music-play-button" onClick={togglePlay}
            aria-label={isPlaying ? texts.music.pauseAriaLabel : texts.music.playAriaLabel}>
            {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
          </button>
          <button aria-label="Fast forward 10 seconds" disabled={!duration} onClick={() => seek(progress + 10)}><FastForward size={21} /></button>
        </div>
        <AppAction className="music-next" onClick={onContinue}>{texts.music.continue}</AppAction>
      </div>
    </AppWindow>
  );
}
