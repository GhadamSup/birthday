import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import AppWindow from "../components/AppWindow";
import AppAction from "../components/AppAction";

import { texts } from "../config/texts";

interface GalleryAppProps {
  onBack: () => void;
  onContinue: () => void;
  initialItemId?: number;
}

interface GalleryItem {
  id: number;
  image: string;
  caption: string;
}

const galleryItems: GalleryItem[] = texts.gallery.items.map(
  (item, i) => ({
    id: i + 1,
    image: `${import.meta.env.BASE_URL}gallery/${["cake", "balloons", "gift", "sparkles", "flowers", "cute"][i]}.jpg`,
    caption: item.caption,
  }),
);

export default function GalleryApp({
  onBack,
  onContinue,
  initialItemId,
}: GalleryAppProps) {
  const [selectedItem, setSelectedItem] =
    useState<GalleryItem | null>(() => galleryItems.find((item) => item.id === initialItemId) ?? null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnItemId = useRef(initialItemId);
  const touchStart = useRef<number | null>(null);
  const viewerOpen = selectedItem !== null;

  const stepPhoto = useCallback((direction: number) => {
    setSelectedItem((current) => {
      if (!current) return current;
      const index = galleryItems.findIndex((item) => item.id === current.id);
      return galleryItems[(index + direction + galleryItems.length) % galleryItems.length];
    });
  }, []);

  useEffect(() => {
    if (!viewerOpen) return;
    const grid = gridRef.current;
    const returnId = returnItemId.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedItem(null);
      }
      if (event.key === "Tab") {
        const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>("button");
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      if (event.key === "ArrowLeft") stepPhoto(-1);
      if (event.key === "ArrowRight") stepPhoto(1);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus && !previousFocus.closest("[inert]")) {
        previousFocus.focus({ preventScroll: true });
      } else {
        grid?.querySelector<HTMLButtonElement>(`[data-gallery-id="${returnId}"]`)?.focus({ preventScroll: true });
      }
    };
  }, [viewerOpen, stepPhoto]);

  return (
    <AppWindow
      title="Gallery"
      onBack={onBack}
    >
      <div className="gallery-app">
        <div className="gallery-intro">
          <span className="gallery-kicker">
            {texts.gallery.kicker}
          </span>

          <h1>
            {texts.gallery.titleLine1}
            <br />
            {texts.gallery.titleLine2}
          </h1>

          <p>
            {texts.gallery.description}
          </p>
        </div>

        <div className="gallery-grid" ref={gridRef}>
          {galleryItems.map(
            (item, index) => (
              <motion.button
                key={item.id}
                data-gallery-id={item.id}
                className={`gallery-card gallery-card-${index + 1}`}
                onClick={() => {
                  returnItemId.current = item.id;
                  setSelectedItem(item);
                }}
                initial={{
                  opacity: 0,
                  y: 20,
                  scale: 0.94,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }}
                transition={{
                  delay: index * 0.08,
                  duration: 0.4,
                  ease: [
                    0.16,
                    1,
                    0.3,
                    1,
                  ],
                }}
              >
                <img
                  src={item.image}
                  alt={item.caption}
                  loading="lazy"
                />
              </motion.button>
            ),
          )}
        </div>

        <AppAction className="gallery-continue" onClick={onContinue}>{texts.gallery.continue}</AppAction>

        <AnimatePresence>
          {selectedItem && (
            <motion.div
              className="gallery-viewer"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              onClick={() =>
                setSelectedItem(null)
              }
            >
              <motion.div
                ref={dialogRef}
                className="gallery-viewer-content"
                role="dialog"
                aria-modal="true"
                aria-label={selectedItem.caption}
                initial={{
                  opacity: 0,
                  scale: 0.88,
                  y: 20,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.92,
                  y: 10,
                }}
                transition={{
                  duration: 0.35,
                  ease: [
                    0.16,
                    1,
                    0.3,
                    1,
                  ],
                }}
                onClick={(event) =>
                  event.stopPropagation()
                }
                onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
                onTouchEnd={(event) => {
                  if (touchStart.current !== null) {
                    const dx = event.changedTouches[0].clientX - touchStart.current;
                    if (Math.abs(dx) > 60) stepPhoto(dx < 0 ? 1 : -1);
                  }
                  touchStart.current = null;
                }}
              >
                <button
                  ref={closeRef}
                  className="gallery-close glass"
                  onClick={() =>
                    setSelectedItem(null)
                  }
                  aria-label={texts.gallery.closeAriaLabel}
                >
                  <X size={18} />
                </button>

                <img
                  src={selectedItem.image}
                  alt={selectedItem.caption}
                />

                <div className="gallery-viewer-toolbar">
                  <button onClick={() => stepPhoto(-1)} aria-label="Previous photo"><ChevronLeft size={20} /></button>
                  <p aria-live="polite">{selectedItem.caption}</p>
                  <button onClick={() => stepPhoto(1)} aria-label="Next photo"><ChevronRight size={20} /></button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppWindow>
  );
}
