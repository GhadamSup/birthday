import { useCallback, useEffect, useRef, useState } from "react";
import { Bird, LockKeyhole } from "lucide-react";
import { useClues } from "../clueContext";
import { clueDigit } from "../config/clues";

type Phase = "ready" | "playing" | "over";
type Pipe = { x: number; center: number; scored: boolean };
type Game = { phase: Phase; y: number; velocity: number; pipes: Pipe[]; score: number; elapsed: number };

const WIDTH = 360;
const HEIGHT = 480;
const FLOOR = 438;
const BIRD_X = 94;
const PIPE_WIDTH = 52;
const GAP = 148;
const SPEED = 120;
const BEST_KEY = "birthday-flappy-best";
const FLIGHT_KEY = "birthday-flappy-flight-seconds";
const CLUE_SECONDS = 240;

function newGame(phase: Phase = "ready"): Game {
  return { phase, y: 220, velocity: phase === "playing" ? -245 : 0,
    pipes: [{ x: 345, center: 205, scored: false }], score: 0, elapsed: 0 };
}

function readBest() {
  try {
    const value = Number(localStorage.getItem(BEST_KEY) ?? 0);
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch { return 0; }
}

function readFlightTime() {
  try {
    const value = Number(localStorage.getItem(FLIGHT_KEY) ?? 0);
    return Number.isFinite(value) ? Math.max(0, Math.min(CLUE_SECONDS, value)) : 0;
  } catch { return 0; }
}

function saveFlightTime(seconds: number) {
  try { localStorage.setItem(FLIGHT_KEY, String(seconds)); } catch { /* Storage may be unavailable. */ }
}

function draw(ctx: CanvasRenderingContext2D, game: Game) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#65c8ef"); sky.addColorStop(1, "#d5f3d9");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const cloud = (x: number, y: number, scale: number) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(-10, -8, 13, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -11, 17, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };
  const drift = (game.elapsed * 12) % 440;
  cloud(65 - drift, 85, .85); cloud(505 - drift, 85, .85);
  cloud(270 - drift, 150, .65); cloud(710 - drift, 150, .65);
  ctx.fillStyle = "#8cd2ad";
  ctx.beginPath(); ctx.moveTo(0, 395);
  for (let x = 0; x <= WIDTH; x += 4) ctx.lineTo(x, 392 + Math.sin((x + game.elapsed * 20) / 38) * 13);
  ctx.lineTo(WIDTH, FLOOR); ctx.lineTo(0, FLOOR); ctx.fill();
  ctx.fillStyle = "#62b996";
  ctx.beginPath(); ctx.moveTo(0, 418);
  for (let x = 0; x <= WIDTH; x += 4) ctx.lineTo(x, 412 + Math.sin((x + game.elapsed * 32) / 27) * 10);
  ctx.lineTo(WIDTH, FLOOR); ctx.lineTo(0, FLOOR); ctx.fill();

  for (const pipe of game.pipes) {
    const top = pipe.center - GAP / 2, bottom = pipe.center + GAP / 2;
    const gradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
    gradient.addColorStop(0, "#3d9e58"); gradient.addColorStop(.28, "#82dd72");
    gradient.addColorStop(.8, "#4ebd59"); gradient.addColorStop(1, "#278b4c");
    ctx.fillStyle = gradient; ctx.strokeStyle = "#26754a"; ctx.lineWidth = 2;
    ctx.fillRect(pipe.x, 0, PIPE_WIDTH, top); ctx.strokeRect(pipe.x, -2, PIPE_WIDTH, top + 2);
    ctx.fillRect(pipe.x, bottom, PIPE_WIDTH, FLOOR - bottom); ctx.strokeRect(pipe.x, bottom, PIPE_WIDTH, FLOOR - bottom);
    ctx.fillRect(pipe.x - 4, top - 19, PIPE_WIDTH + 8, 19); ctx.strokeRect(pipe.x - 4, top - 19, PIPE_WIDTH + 8, 19);
    ctx.fillRect(pipe.x - 4, bottom, PIPE_WIDTH + 8, 19); ctx.strokeRect(pipe.x - 4, bottom, PIPE_WIDTH + 8, 19);
  }
  ctx.fillStyle = "#d4a36a"; ctx.fillRect(0, FLOOR, WIDTH, HEIGHT - FLOOR);
  ctx.fillStyle = "#78c75a"; ctx.fillRect(0, FLOOR, WIDTH, 9);
  ctx.fillStyle = "#579f45"; ctx.fillRect(0, FLOOR + 8, WIDTH, 3);
  ctx.save(); ctx.translate(BIRD_X, game.y);
  ctx.rotate(Math.max(-.35, Math.min(.9, game.velocity / 650)));
  ctx.fillStyle = "#ffd455"; ctx.strokeStyle = "#a36b23"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#f3a83e";
  ctx.beginPath(); ctx.ellipse(-7, 4, 9, 5, -.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "white"; ctx.beginPath(); ctx.ellipse(8, -5, 6, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#242238"; ctx.beginPath(); ctx.arc(10, -5, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f17835"; ctx.beginPath(); ctx.moveTo(12, 1); ctx.lineTo(23, 4); ctx.lineTo(12, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export default function FlappyBird() {
  const { reveal } = useClues();
  const [initialFlightTime] = useState(readFlightTime);
  const flightTime = useRef(initialFlightTime);
  const [clueShown, setClueShown] = useState(initialFlightTime >= CLUE_SECONDS);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progressBar = useRef<HTMLDivElement>(null);
  const game = useRef<Game>(newGame());
  const [best, setBest] = useState(readBest);
  const bestRef = useRef(best);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);

  const flap = useCallback(() => {
    if (game.current.phase !== "playing") {
      game.current = newGame("playing");
      setScore(0); setPhase("playing");
    } else game.current.velocity = -245;
  }, []);

  useEffect(() => {
    const progress = initialFlightTime / CLUE_SECONDS;
    progressBar.current?.style.setProperty("--flight-progress", String(progress));
    progressBar.current?.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    return () => saveFlightTime(flightTime.current);
  }, [initialFlightTime]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.code === "Space" || event.code === "ArrowUp") && !(event.target instanceof HTMLElement &&
        event.target.closest("button, input, select"))) {
        event.preventDefault();
        if (!event.repeat) flap();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [flap]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    draw(ctx, game.current);
    if (phase !== "playing") return;
    let frame = 0, last = 0, lastSavedTime = flightTime.current;
    const visibility = () => {
      last = 0;
      if (document.hidden) saveFlightTime(flightTime.current);
    };
    document.addEventListener("visibilitychange", visibility);
    const tick = (time: number) => {
      if (document.hidden) { last = 0; frame = requestAnimationFrame(tick); return; }
      const activeDt = last ? Math.min((time - last) / 1000, .25) : 0;
      const dt = Math.min(activeDt, .035);
      last = time;
      const g = game.current;
      if (g.phase !== "playing") return;
      g.elapsed += dt; g.velocity += 720 * dt; g.y += g.velocity * dt;
      const previousTime = flightTime.current;
      flightTime.current = Math.min(CLUE_SECONDS, previousTime + activeDt);
      if (flightTime.current - lastSavedTime >= 5) {
        saveFlightTime(flightTime.current);
        lastSavedTime = flightTime.current;
      }
      if (previousTime < CLUE_SECONDS && flightTime.current >= CLUE_SECONDS) {
        reveal("flappy"); setClueShown(true); saveFlightTime(flightTime.current);
      }
      const progress = flightTime.current / CLUE_SECONDS;
      progressBar.current?.style.setProperty("--flight-progress", String(progress));
      progressBar.current?.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      for (const pipe of g.pipes) {
        pipe.x -= SPEED * dt;
        if (!pipe.scored && pipe.x + PIPE_WIDTH < BIRD_X - 12) {
          pipe.scored = true; g.score++; setScore(g.score);
        }
      }
      const lastPipe = g.pipes[g.pipes.length - 1];
      if (lastPipe.x < WIDTH - 205) {
        g.pipes.push({ x: WIDTH + 12, center: 125 + Math.random() * 175, scored: false });
      }
      g.pipes = g.pipes.filter((pipe) => pipe.x > -PIPE_WIDTH - 8);
      const hit = g.y < 12 || g.y + 12 >= FLOOR || g.pipes.some((pipe) =>
        BIRD_X + 13 > pipe.x - 4 && BIRD_X - 13 < pipe.x + PIPE_WIDTH + 4 &&
        (g.y - 10 < pipe.center - GAP / 2 || g.y + 10 > pipe.center + GAP / 2));
      draw(ctx, g);
      if (hit) {
        g.phase = "over"; setPhase("over");
        saveFlightTime(flightTime.current);
        if (g.score > bestRef.current) {
          bestRef.current = g.score; setBest(g.score);
          try { localStorage.setItem(BEST_KEY, String(g.score)); } catch { /* Storage may be unavailable. */ }
        }
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [phase, reveal]);

  return <div className="flappy-game">
    <div className="flappy-stage">
      <canvas ref={canvas} width={WIDTH * 2} height={HEIGHT * 2} onPointerDown={(event) => {
        event.preventDefault(); flap();
      }} aria-label="Flappy Bird game area" />
      <div className="flappy-flight">
        <div className="flappy-flight-track" ref={progressBar} role="progressbar"
          aria-label="Flight to the clue" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
          <span className="flappy-flight-bird"><Bird size={18} fill="currentColor" /></span>
        </div>
        <span className={`flappy-flight-end ${clueShown ? "unlocked" : ""}`}
          role="status" aria-label={clueShown ? `Clue 2 of 4, digit ${clueDigit("flappy")}` : "Clue locked"}>
          {clueShown ? clueDigit("flappy") : <LockKeyhole size={15} />}
        </span>
      </div>
      {phase === "playing" && <div className="flappy-score" aria-label={`Score ${score}`}>{score}</div>}
      {phase !== "playing" && <div className="flappy-overlay">
        <h1>{phase === "ready" ? "Flappy Bird" : "Game Over"}</h1>
        <p>{phase === "ready" ? "Tap or press Space to flap." : `Score ${score} · Best ${best}`}</p>
        <button onClick={flap}>{phase === "ready" ? "Play" : "Try again"}</button>
      </div>}
    </div>
    <p className="flappy-hint">Best score {best} · Tap or press ↑</p>
  </div>;
}
