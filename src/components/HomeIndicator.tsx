import { useRef } from "react";

export default function HomeIndicator({ onHome }: { onHome?: () => void }) {
  const startY = useRef<number | null>(null);
  if (!onHome) return <div className="home-indicator" />;

  return (
    <button
      className="home-gesture-area"
      aria-label="Return to home screen"
      onClick={onHome}
      onPointerDown={(event) => {
        startY.current = event.clientY;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={(event) => {
        if (startY.current !== null && startY.current - event.clientY > 24) {
          onHome();
        }
        startY.current = null;
      }}
      onPointerCancel={() => { startY.current = null; }}
    >
      <span className="home-gesture-bar" />
    </button>
  );
}
