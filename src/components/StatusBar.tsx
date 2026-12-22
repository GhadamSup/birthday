import { useEffect, useRef, useState } from "react";
import { BatteryFull, Heart, Pause, Play, Sparkles, Wifi } from "lucide-react";
import { texts } from "../config/texts";
import type { MusicPlayer } from "../hooks/useMusicPlayer";
import { useClues } from "../clueContext";
import { clueDigit } from "../config/clues";

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false });
}

export default function StatusBar({ player, onOpenMusic }: {
  player: MusicPlayer;
  onOpenMusic?: () => void;
}) {
  const [islandStep, setIslandStep] = useState<0 | 1 | 2 | 3>(0);
  const { reveal } = useClues();
  const [expanded, setExpanded] = useState(false);
  const [time, setTime] = useState(() => formatTime(new Date()));
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const taps = useRef(0);
  const islandRef = useRef<HTMLDivElement>(null);
  const musicVisible = (player.isPlaying || (player.progress > 0 && player.progress < player.duration) || expanded) && islandStep === 0;
  const fraction = player.duration > 0 ? Math.min(100, player.progress / player.duration * 100) : 0;

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    if (tapTimer.current) clearTimeout(tapTimer.current);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setTime(formatTime(new Date())), 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const outside = (event: PointerEvent) => {
      if (!islandRef.current?.contains(event.target as Node)) setExpanded(false);
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setExpanded(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key);
    };
  }, [expanded]);

  const tapIsland = () => {
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (resetTimer.current) clearTimeout(resetTimer.current);
    if (tapTimer.current) clearTimeout(tapTimer.current);
    taps.current += 1;
    if (taps.current >= 3) {
      taps.current = 0;
      reveal("island");
      setIslandStep(3);
      resetTimer.current = setTimeout(() => setIslandStep(0), 4500);
      return;
    }
    if (!musicVisible && !player.isPlaying) setIslandStep(taps.current as 1 | 2);
    tapTimer.current = setTimeout(() => {
      const count = taps.current;
      taps.current = 0;
      setIslandStep(0);
      if (count === 1 && (player.isPlaying || (player.progress > 0 && player.progress < player.duration))) {
        setExpanded(true);
      }
    }, 420);
  };

  return (
    <header className="status-bar">
      <span className="status-time">{time}</span>
      <div ref={islandRef} className="island-container">
        {expanded ? (
          <section className="dynamic-island island-morphed" aria-label="Music controls">
            <button className="island-collapse" onClick={() => setExpanded(false)} aria-label="Collapse Dynamic Island" aria-expanded="true">
              <span className={`island-wave ${player.isPlaying ? "wave-playing" : ""}`} aria-hidden="true"><i /><i /><i /><i /><i /></span>
            </button>
            <button className="island-track" onClick={() => { setExpanded(false); onOpenMusic?.(); }} disabled={!onOpenMusic}>
              <img src={`${import.meta.env.BASE_URL}music/cover.jpg`} alt="" />
              <span><strong>{texts.music.songTitle}</strong><small>{texts.music.songSubtitle}</small></span>
            </button>
            <button className="island-play" onClick={player.togglePlay} aria-label={player.isPlaying ? "Pause music" : "Play music"}>
              {player.isPlaying ? <Pause size={21} fill="currentColor" /> : <Play size={21} fill="currentColor" />}
            </button>
            <div className="island-track-progress" aria-hidden="true"><span style={{ width: `${fraction}%` }} /></div>
          </section>
        ) : (
        <button type="button" className={`dynamic-island ${musicVisible ? "island-music" : `island-step-${islandStep}`} ${expanded ? "island-music-expanded" : ""}`}
          aria-label={musicVisible ? "Music activity" : islandStep === 3 ? `Clue 1 of 4, digit ${clueDigit("island")}` : "Dynamic Island"}
          aria-expanded={musicVisible ? expanded : undefined} onClick={tapIsland}>
          {musicVisible ? (
            <>
              <img className="island-album" src={`${import.meta.env.BASE_URL}music/cover.jpg`} alt="" />
              <span className={`island-wave ${player.isPlaying ? "wave-playing" : ""}`} aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => <i key={i} style={{ animationDelay: `${i * -0.17}s` }} />)}
              </span>
            </>
          ) : (
            <>
              {islandStep > 0 && <span className="island-heart" key={islandStep} aria-hidden="true">
                <Heart size={islandStep === 3 ? 22 : 15} fill="currentColor" />
              </span>}
              {islandStep === 3 && <span className="island-message" aria-hidden="true">
                <strong>Clue 1 of 4 · {clueDigit("island")}</strong><span><Sparkles size={12} /> Made with love</span>
              </span>}
            </>
          )}
        </button>
        )}
      </div>
      <span className="island-announcement" role="status">
        {!musicVisible && islandStep === 3 ? `Clue 1 of 4. Digit ${clueDigit("island")}.` : ""}
      </span>
      <div className="status-icons">
        <div className="signal-bars" aria-label="Signal strength">
          <span className="signal-bar" style={{ height: 4 }} /><span className="signal-bar" style={{ height: 7 }} />
          <span className="signal-bar" style={{ height: 10 }} /><span className="signal-bar" style={{ height: 13 }} />
        </div>
        <Wifi size={14} strokeWidth={2.3} /><BatteryFull size={18} strokeWidth={2.3} />
      </div>
    </header>
  );
}
