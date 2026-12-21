import { useEffect, useRef, useState } from "react";
import { ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import AppWindow from "../components/AppWindow";

import { texts } from "../config/texts";

interface GalleryAppProps {
  onBack: () => void;
  onContinue: () => void;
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
}: GalleryAppProps) {
  const [selectedItem, setSelectedItem] =
    useState<GalleryItem | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!selectedItem) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedItem(null);
      }
      if (event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [selectedItem]);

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

        <div className="gallery-grid">
          {galleryItems.map(
            (item, index) => (
              <motion.button
                key={item.id}
                className={`gallery-card gallery-card-${index + 1}`}
                onClick={() =>
                  setSelectedItem(item)
                }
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

        <motion.button
          className="gallery-continue glass"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          onClick={onContinue}
        >
          {texts.gallery.continue}
          <ChevronRight size={16} />
        </motion.button>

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

                <p>
                  {selectedItem.caption}
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppWindow>
  );
}
