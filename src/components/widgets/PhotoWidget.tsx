import { useState } from "react";

import { ChevronRight } from "lucide-react";

import { texts } from "../../config/texts";

interface PhotoWidgetProps {
  onOpenApp: (appId: string, rect?: DOMRect) => void;
}

const photos = texts.photoWidget.items.map(
  (item, i) => ({
    src: `${import.meta.env.BASE_URL}gallery/${["cake", "sparkles", "flowers"][i]}.jpg`,
    caption: item.caption,
  }),
);

export default function PhotoWidget({
  onOpenApp,
}: PhotoWidgetProps) {
  const [index] = useState(
    () => Math.floor(Math.random() * photos.length),
  );

  const photo = photos[index];

  return (
    <button
      className="widget widget-photo"
      onClick={(event) => onOpenApp("photos", event.currentTarget.getBoundingClientRect())}
    >
      <img
        src={photo.src}
        alt={photo.caption}
        className="widget-photo-img"
      />

      <div className="widget-photo-overlay">
        <span className="widget-photo-label">
          {texts.photoWidget.label}
        </span>

        <span className="widget-photo-caption">
          {photo.caption}
          <ChevronRight size={12} />
        </span>
      </div>
    </button>
  );
}
