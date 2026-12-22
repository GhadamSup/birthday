import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, Heart, MessageCircle, Sparkles, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import AppWindow from "../components/AppWindow";
import AppAction from "../components/AppAction";
import PresenceDialog from "../components/PresenceDialog";
import { texts } from "../config/texts";

interface MomentsAppProps {
  onBack: () => void;
  onContinue: () => void;
}

const icons = [MessageCircle, Clock, Heart, Sparkles];
const moments = texts.moments.items;

export default function MomentsApp({ onBack, onContinue }: MomentsAppProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const isOpen = selected !== null;

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus({ preventScroll: true });
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
      if (event.key === "ArrowLeft") setSelected((n) => n === null ? n : (n + moments.length - 1) % moments.length);
      if (event.key === "ArrowRight") setSelected((n) => n === null ? n : (n + 1) % moments.length);
      if (event.key === "Tab") {
        const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>("button");
        if (!buttons?.length) return;
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      returnRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const move = (direction: number) => setSelected((n) => n === null ? n : (n + direction + moments.length) % moments.length);
  const SelectedIcon = selected === null ? Sparkles : icons[selected % icons.length];

  return (
    <AppWindow title="Memories" onBack={onBack} className="memories-window"
      footer={
        <AnimatePresence>
          {selected !== null && (
            <PresenceDialog ref={dialogRef} className="memory-detail" label={moments[selected].title}>
              <header className="memory-detail-header">
                <span>Memory {selected + 1} of {moments.length}</span>
                <button ref={closeRef} className="photo-glass-button" onClick={() => setSelected(null)} aria-label="Close memory"><X size={20} /></button>
              </header>
              <div className={`memory-detail-art memory-art-${selected % 4}`}><SelectedIcon size={56} strokeWidth={1.5} /></div>
              <div className="memory-detail-text">
                <span>{moments[selected].date}</span>
                <h2>{moments[selected].title}</h2>
                <p>{moments[selected].text}</p>
              </div>
              <footer className="memory-detail-controls">
                <button className="photo-glass-button" onClick={() => move(-1)} aria-label="Previous memory"><ChevronLeft size={20} /></button>
                <button className="photo-glass-button" onClick={() => move(1)} aria-label="Next memory"><ChevronRight size={20} /></button>
              </footer>
            </PresenceDialog>
          )}
        </AnimatePresence>
      }>
      <div className="memories-library">
        <p className="memories-description">{texts.moments.description}</p>
        <div className="memories-list">
          {moments.map((moment, index) => {
            const Icon = icons[index % icons.length];
            return (
              <button key={index} className="memory-card" onClick={(event) => {
                returnRef.current = event.currentTarget;
                setSelected(index);
              }}>
                <span className={`memory-card-art memory-art-${index % 4}`} aria-hidden="true"><Icon size={32} strokeWidth={1.6} /></span>
                <span className="memory-card-copy"><span>{moment.date}</span><strong>{moment.title}</strong></span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            );
          })}
        </div>
        <div className="memories-ending">
          <h2>{texts.moments.endingTitleLine1} {texts.moments.endingTitleLine2}</h2>
          <p>{texts.moments.endingText}</p>
          <AppAction onClick={onContinue}>{texts.moments.continue}</AppAction>
        </div>
      </div>
    </AppWindow>
  );
}
