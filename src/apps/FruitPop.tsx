import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";

type Cell = { t: number; fall: number; pop: number };
type Effect = { x: number; y: number; r: number; age: number };
type Game = {
  grid: Cell[][];
  resolving: boolean;
  selected: [number, number] | null;
  effects: Effect[];
  combo: number;
};

const COLS = 8;
const ROWS = 8;
const CELL = 40;
const W = COLS * CELL;
const H = ROWS * CELL;
const FALL_SPEED = 1600;
const BEST_KEY = "birthday-fruit-best";

const FRUITS = [
  { r: 12, base: "#ff4d5e", hi: "#ff9aa6", pts: 5, leaf: false },
  { r: 13.5, base: "#ff8f1f", hi: "#ffd08a", pts: 7, leaf: true },
  { r: 14.5, base: "#f4d03f", hi: "#fff3a8", pts: 9, leaf: true },
  { r: 16, base: "#5cb85c", hi: "#a5e0a5", pts: 14, leaf: true },
];
const WEIGHTS = [0.3, 0.28, 0.24, 0.18];

function randomType() {
  let s = Math.random();
  for (let i = 0; i < FRUITS.length; i++) { s -= WEIGHTS[i]; if (s < 0) return i; }
  return FRUITS.length - 1;
}

function readBest() {
  try {
    const value = Number(localStorage.getItem(BEST_KEY) ?? 0);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch { return 0; }
}

function matchesOf(grid: Cell[][]): [number, number][] {
  const t = grid.map((row) => row.map((c) => c.t));
  const hit = Array.from({ length: ROWS }, () => Array<boolean>(COLS).fill(false));
  for (let r = 0; r < ROWS; r++) {
    let run = 1;
    for (let c = 1; c <= COLS; c++) {
      if (c < COLS && t[r][c] === t[r][c - 1]) run++;
      else { if (run >= 3) for (let k = c - run; k < c; k++) hit[r][k] = true; run = 1; }
    }
  }
  for (let c = 0; c < COLS; c++) {
    let run = 1;
    for (let r = 1; r <= ROWS; r++) {
      if (r < ROWS && t[r][c] === t[r - 1][c]) run++;
      else { if (run >= 3) for (let k = r - run; k < r; k++) hit[k][c] = true; run = 1; }
    }
  }
  const out: [number, number][] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (hit[r][c]) out.push([r, c]);
  return out;
}

function hasMove(grid: Cell[][]): boolean {
  const t = grid.map((row) => row.map((c) => c.t));
  const creates = (r: number, c: number) =>
    (c > 1 && t[r][c] === t[r][c - 1] && t[r][c] === t[r][c - 2]) ||
    (c < COLS - 2 && t[r][c] === t[r][c + 1] && t[r][c] === t[r][c + 2]) ||
    (r > 1 && t[r][c] === t[r - 1][c] && t[r][c] === t[r - 2][c]) ||
    (r < ROWS - 2 && t[r][c] === t[r + 1][c] && t[r][c] === t[r + 2][c]);
  const trySwap = (r1: number, c1: number, r2: number, c2: number) => {
    const a = t[r1][c1], b = t[r2][c2];
    t[r1][c1] = b; t[r2][c2] = a;
    const ok = creates(r1, c1) || creates(r2, c2);
    t[r1][c1] = a; t[r2][c2] = b;
    return ok;
  };
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (c < COLS - 1 && trySwap(r, c, r, c + 1)) return true;
      if (r < ROWS - 1 && trySwap(r, c, r + 1, c)) return true;
    }
  return false;
}

function makeGrid(): Cell[][] {
  const t: number[][] = Array.from({ length: ROWS }, () => Array<number>(COLS).fill(0));
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      let v = randomType();
      while ((c >= 2 && t[r][c - 1] === v && t[r][c - 2] === v) ||
        (r >= 2 && t[r - 1][c] === v && t[r - 2][c] === v)) v = randomType();
      t[r][c] = v;
    }
  let cells: Cell[][] = t.map((row) => row.map((v) => ({ t: v, fall: 0, pop: 0 })));
  let guard = 0;
  while (!hasMove(cells) && guard++ < 60) {
    cells = makeGrid();
  }
  return cells;
}

function applyGravity(grid: Cell[][]) {
  for (let c = 0; c < COLS; c++) {
    let write = ROWS - 1;
    for (let r = ROWS - 1; r >= 0; r--) {
      const cell = grid[r][c];
      if (cell.t !== -1) {
        if (r !== write) {
          grid[write][c] = cell;
          cell.fall = (write - r) * CELL;
          grid[r][c] = { t: -1, fall: 0, pop: 0 };
        }
        write--;
      }
    }
    for (let r = write; r >= 0; r--) {
      grid[r][c] = { t: randomType(), fall: (r + 1) * CELL, pop: 0 };
    }
  }
}

function drawFruit(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, scale = 1) {
  const f = FRUITS[t], r = f.r * scale;
  ctx.save();
  ctx.translate(x, y);
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  grad.addColorStop(0, f.hi);
  grad.addColorStop(1, f.base);
  ctx.fillStyle = grad;
  ctx.strokeStyle = "rgba(0,0,0,.15)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.45)";
  ctx.beginPath();
  ctx.ellipse(-r * 0.32, -r * 0.36, r * 0.3, r * 0.17, -0.6, 0, Math.PI * 2);
  ctx.fill();
  if (f.leaf) {
    ctx.strokeStyle = "#7a4b1f";
    ctx.lineWidth = Math.max(1.5, r * 0.08);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.6);
    ctx.lineTo(r * 0.18, -r - 2);
    ctx.stroke();
    ctx.fillStyle = "#3e8e41";
    ctx.beginPath();
    ctx.ellipse(r * 0.28, -r - 1, r * 0.3, r * 0.15, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function tile(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, radius: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, s, s, radius);
}

function draw(ctx: CanvasRenderingContext2D, g: Game) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#fff7e9");
  bg.addColorStop(1, "#ffe3c7");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      ctx.fillStyle = (r + c) % 2 ? "rgba(255,255,255,.5)" : "rgba(255,255,255,.28)";
      tile(ctx, c * CELL + 2, r * CELL + 2, CELL - 4, 9);
      ctx.fill();
    }
  if (g.selected) {
    const [r, c] = g.selected;
    ctx.strokeStyle = "rgba(255,255,255,.95)";
    ctx.lineWidth = 3;
    tile(ctx, c * CELL + 3, r * CELL + 3, CELL - 6, 10);
    ctx.stroke();
  }
  for (const e of g.effects) {
    ctx.strokeStyle = `rgba(255,140,90,${(1 - e.age) * 0.9})`;
    ctx.lineWidth = 3 * (1 - e.age) + 1;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r + e.age * 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const cell = g.grid[r][c];
      if (cell.t === -1) continue;
      const cx = c * CELL + CELL / 2;
      const cy = r * CELL + CELL / 2 - cell.fall;
      if (cell.pop > 0) {
        ctx.globalAlpha = 1 - Math.max(0, cell.pop - 0.4) / 0.6;
        drawFruit(ctx, cell.t, cx, cy, 1 + 0.35 * Math.sin(cell.pop * Math.PI));
        ctx.globalAlpha = 1;
      } else drawFruit(ctx, cell.t, cx, cy);
    }
}

export default function FruitPop() {
  const [best, setBest] = useState(readBest);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [note, setNote] = useState("");
  const [phase, setPhase] = useState<"ready" | "playing">("ready");
  const game = useRef<Game>({ grid: makeGrid(), resolving: false, selected: null, effects: [], combo: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const bestRef = useRef(best);
  const noteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const start = useCallback(() => {
    game.current = { grid: makeGrid(), resolving: false, selected: null, effects: [], combo: 0 };
    setScore(0);
    setCombo(0);
    setPhase("playing");
  }, []);

  const addScore = useCallback((gained: number) => {
    setScore((old) => {
      const next = old + gained;
      if (next > bestRef.current) {
        bestRef.current = next;
        setBest(next);
        try { localStorage.setItem(BEST_KEY, String(next)); } catch { /* Storage may be unavailable. */ }
      }
      return next;
    });
  }, []);

  const flashNote = useCallback((text: string) => {
    setNote(text);
    if (noteTimer.current) clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => setNote(""), 1800);
  }, []);

  useEffect(() => () => { if (noteTimer.current) clearTimeout(noteTimer.current); }, []);

  const onPointerDown = useCallback((event: RPointerEvent<HTMLCanvasElement>) => {
    const g = game.current;
    if (phase !== "playing" || g.resolving) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const c = Math.floor(((event.clientX - rect.left) / rect.width) * COLS);
    const r = Math.floor(((event.clientY - rect.top) / rect.height) * ROWS);
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
    const sel = g.selected;
    if (!sel) { g.selected = [r, c]; return; }
    if (sel[0] === r && sel[1] === c) { g.selected = null; return; }
    if (Math.abs(sel[0] - r) + Math.abs(sel[1] - c) === 1) {
      const [r1, c1] = sel;
      const a = g.grid[r1][c1], b = g.grid[r][c];
      const t = a.t; a.t = b.t; b.t = t;
      if (matchesOf(g.grid).length) g.resolving = true;
      else { a.t = b.t; b.t = t; }
      g.selected = null;
    } else g.selected = [r, c];
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing") return;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    draw(ctx, game.current);
    let last = 0;
    let frame = 0;

    const tick = (time: number) => {
      if (document.hidden) { last = 0; frame = requestAnimationFrame(tick); return; }
      const dt = last ? Math.min((time - last) / 1000, 0.05) : 0;
      last = time;
      const g = game.current;

      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++) {
          const cell = g.grid[r][c];
          if (cell.pop > 0) {
            cell.pop = Math.min(1, cell.pop + dt * 4.5);
            if (cell.pop === 1) cell.t = -1;
          }
        }
      if (g.grid.some((row) => row.some((cell) => cell.t === -1))) applyGravity(g.grid);
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++) {
          const cell = g.grid[r][c];
          if (cell.fall > 0) cell.fall = Math.max(0, cell.fall - FALL_SPEED * dt);
        }

      if (g.resolving) {
        const settled = !g.grid.some((row) => row.some((cell) => cell.t === -1 || cell.fall > 0 || cell.pop > 0));
        if (settled) {
          const m = matchesOf(g.grid);
          if (m.length) {
            g.combo += 1;
            setCombo(g.combo);
            let gained = 0;
            for (const [r, c] of m) {
              const cell = g.grid[r][c];
              gained += FRUITS[cell.t].pts;
              cell.pop = 0.001;
              g.effects.push({ x: c * CELL + CELL / 2, y: r * CELL + CELL / 2, r: FRUITS[cell.t].r, age: 0 });
            }
            addScore(gained * g.combo);
          } else {
            g.resolving = false;
            g.combo = 0;
            setCombo(0);
            if (!hasMove(g.grid)) {
              g.grid = makeGrid();
              for (let r = 0; r < ROWS; r++)
                for (let c = 0; c < COLS; c++) g.grid[r][c].fall = (r + 1) * CELL;
              g.resolving = true;
              flashNote("No moves left — reshuffled");
            }
          }
        }
      }

      for (const e of g.effects) e.age += dt * 2.6;
      g.effects = g.effects.filter((e) => e.age < 1);

      draw(ctx, g);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, addScore, flashNote]);

  return <div className="fruit-game">
    <div className="fruit-stage">
      <canvas ref={canvas} width={W * 2} height={H * 2} onPointerDown={onPointerDown}
        aria-label="Fruit Pop game board" />
      {phase === "playing" && <div className="fruit-score" aria-label={`Score ${score}`}>
        {score}{combo > 1 && <span className="fruit-combo">×{combo}</span>}
      </div>}
      {phase === "ready" && <div className="fruit-overlay">
        <h1>Fruit Pop</h1>
        <p>Swap two neighbouring fruits to line up three of a kind. Chains pop for extra points.</p>
        <button onClick={start}>Play</button>
      </div>}
    </div>
    <p className="fruit-hint">{note ? note : `Best score ${best} · Tap a fruit, then a neighbour, to swap`}</p>
  </div>;
}
