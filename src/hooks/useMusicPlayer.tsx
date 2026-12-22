import { useEffect, useRef, useState } from "react";

export function useMusicPlayer(volume: number) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        setError(false);
        await audio.play();
      } catch {
        setError(true);
      }
    } else audio.pause();
  };

  const seek = (time: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration, time));
    setProgress(audio.currentTime);
  };

  const audio = (
    <audio
      ref={audioRef}
      src={`${import.meta.env.BASE_URL}music/birthday-song.mp3`}
      preload="metadata"
      onLoadedMetadata={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
      onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)}
      onPlay={() => setIsPlaying(true)}
      onPause={() => setIsPlaying(false)}
      onEnded={() => { setIsPlaying(false); setProgress(0); }}
      onError={() => setError(true)}
    />
  );

  return { audio, isPlaying, progress, duration, error, togglePlay, seek };
}

export type MusicPlayer = ReturnType<typeof useMusicPlayer>;
