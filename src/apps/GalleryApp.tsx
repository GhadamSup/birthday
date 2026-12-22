import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import AppWindow from "../components/AppWindow";
import AppAction from "../components/AppAction";
import PresenceDialog from "../components/PresenceDialog";
import { texts } from "../config/texts";

interface GalleryAppProps {
  onBack: () => void;
  onContinue: () => void;
  initialItemId?: number;
}

const galleryItems = texts.gallery.items.map((item, i) => ({
  id: i + 1,
  image: `${import.meta.env.BASE_URL}gallery/${["cake", "balloons", "gift", "sparkles", "flowers", "cute"][i]}.jpg`,
  caption: item.caption,
}));

export default function GalleryApp({ onBack, onContinue, initialItemId }: GalleryAppProps) {
  const [selectedId, setSelectedId] = useState<number | undefined>(initialItemId);
  const selected = galleryItems.find((item) => item.id === selectedId);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const returnId = useRef(initialItemId);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const reduceMotion = useReducedMotion();
  const viewerOpen = Boolean(selected);

  const stepPhoto = useCallback((direction: number) => {
    setSelectedId((id) => {
      const index = galleryItems.findIndex((item) => item.id === id);
      return galleryItems[(index + direction + galleryItems.length) % galleryItems.length].id;
    });
  }, []);

  useEffect(() => {
    if (!viewerOpen) return;
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedId(undefined);
      if (event.key === "ArrowLeft") stepPhoto(-1);
      if (event.key === "ArrowRight") stepPhoto(1);
      if (event.key === "Tab") {
        const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>("button");
        if (!buttons?.length) return;
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const grid = gridRef.current;
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      grid?.querySelector<HTMLButtonElement>(`[data-gallery-id="${returnId.current}"]`)?.focus({ preventScroll: true });
    };
  }, [viewerOpen, stepPhoto]);

  return (
    <AppWindow title="Photos" onBack={onBack} className="photos-window"
      footer={
        <AnimatePresence>
          {selected && (
            <PresenceDialog className="photo-viewer" ref={dialogRef} label={selected.caption}>
              <header className="photo-viewer-header">
                <span>{selected.id} of {galleryItems.length}</span>
                <button ref={closeRef} className="photo-glass-button" onClick={() => setSelectedId(undefined)}
                  aria-label={texts.gallery.closeAriaLabel}><X size={20} /></button>
              </header>
              <div className="photo-viewer-stage"
                onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
                onTouchEnd={(event) => {
                  if (!touchStart.current) return;
                  const dx = event.changedTouches[0].clientX - touchStart.current.x;
                  const dy = event.changedTouches[0].clientY - touchStart.current.y;
                  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) stepPhoto(dx < 0 ? 1 : -1);
                  touchStart.current = null;
                }}
                onTouchCancel={() => { touchStart.current = null; }}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img key={selected.id} src={selected.image} alt={selected.caption}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: .98 }}
                    animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                    transition={{ duration: .16 }} />
                </AnimatePresence>
              </div>
              <footer className="photo-viewer-footer">
                <button className="photo-glass-button" onClick={() => stepPhoto(-1)} aria-label="Previous photo"><ChevronLeft size={20} /></button>
                <p aria-live="polite">{selected.caption}</p>
                <button className="photo-glass-button" onClick={() => stepPhoto(1)} aria-label="Next photo"><ChevronRight size={20} /></button>
              </footer>
            </PresenceDialog>
          )}
        </AnimatePresence>
      }>
      <div className="photos-library">
        <div className="photos-section-heading"><h2>Library</h2><span>{galleryItems.length} photos</span></div>
        <div className="photos-grid" ref={gridRef}>
          {galleryItems.map((item) => (
            <button key={item.id} data-gallery-id={item.id} className="photo-thumbnail"
              onClick={() => { returnId.current = item.id; setSelectedId(item.id); }}>
              <img src={item.image} alt={item.caption} loading="lazy" />
            </button>
          ))}
        </div>
        <div className="photos-library-note">
          <h2>{texts.gallery.titleLine1} {texts.gallery.titleLine2}</h2>
          <p>{texts.gallery.description}</p>
        </div>
        <AppAction className="gallery-continue" onClick={onContinue}>{texts.gallery.continue}</AppAction>
      </div>
    </AppWindow>
  );
}
