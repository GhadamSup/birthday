import { Disc3, Pause, Play } from "lucide-react";
import { texts } from "../../config/texts";
import type { MusicPlayer } from "../../hooks/useMusicPlayer";

interface VinylWidgetProps {
  player: MusicPlayer;
  onOpenMusic: () => void;
}

export default function VinylWidget({ player, onOpenMusic }: VinylWidgetProps) {
  const { isPlaying, progress, duration, togglePlay, error } = player;
  const fraction = duration > 0 ? Math.min(1, progress / duration) : 0;

  return (
    <section className={`vinyl-widget ${isPlaying ? "vinyl-playing" : ""}`} aria-label="Vinyl music player">
      <button className="vinyl-open" onClick={onOpenMusic} aria-label="Open Music">
        <span className="vinyl-disc" aria-hidden="true">
          <span className="vinyl-label"><img src={`${import.meta.env.BASE_URL}music/cover.jpg`} alt="" /></span>
        </span>
        <span className="vinyl-arm" aria-hidden="true" />
        <span className="vinyl-heading"><Disc3 size={12} /> Vinyl</span>
      </button>
      <div className="vinyl-bottom">
        <span className="vinyl-title">{texts.music.songTitle}</span>
        <button className="vinyl-toggle" onClick={togglePlay}
          aria-label={isPlaying ? "Pause music" : "Play music"}>
          {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
      </div>
      <div className="vinyl-progress" aria-hidden="true"><span style={{ width: `${fraction * 100}%` }} /></div>
      {error && <span className="vinyl-error" role="status">Playback unavailable</span>}
    </section>
  );
}
