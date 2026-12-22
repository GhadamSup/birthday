import type { MusicPlayer } from "../../hooks/useMusicPlayer";

interface VinylWidgetProps {
  player: MusicPlayer;
  onOpenMusic: () => void;
}

export default function VinylWidget({ player, onOpenMusic }: VinylWidgetProps) {
  const { isPlaying } = player;

  return (
    <section className={`vinyl-widget ${isPlaying ? "vinyl-playing" : ""}`} aria-label="Vinyl music player">
      <button className="vinyl-open" onClick={onOpenMusic} aria-label="Open Music">
        <span className="vinyl-disc" aria-hidden="true">
          <span className="vinyl-label"><img src={`${import.meta.env.BASE_URL}music/cover.jpg`} alt="" /></span>
        </span>
      </button>
    </section>
  );
}
