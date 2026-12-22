import { useState } from "react";

import { Image } from "lucide-react";

import { texts } from "../../config/texts";

interface PhotoWidgetProps {
  onOpenApp: (appId: string, rect?: DOMRect, photoId?: number) => void;
}

const photoIds = [1, 4, 5];
const photos = texts.photoWidget.items.map(
  (item, i) => ({
    src: `${import.meta.env.BASE_URL}gallery/${["cake", "sparkles", "flowers"][i]}.jpg`,
    caption: item.caption,
    id: photoIds[i],
  }),
);

export default function PhotoWidget({
  onOpenApp,
}: PhotoWidgetProps) {
  const [index] = useState(() => new Date().getDate() % photos.length);
  const [imageFailed, setImageFailed] = useState(false);

  const photo = photos[index];

  return (
    <button
      className="widget widget-photo"
      aria-label={`Open photo: ${photo.caption}`}
      onClick={(event) => onOpenApp("photos", event.currentTarget.getBoundingClientRect(), photo.id)}
    >
      {!imageFailed ? <img
        src={photo.src}
        alt=""
        className="widget-photo-img"
        onError={() => setImageFailed(true)}
      /> : <div className="widget-photo-fallback" aria-hidden="true"><Image size={28} /></div>}

      <div className="widget-photo-overlay">
        <span className="widget-photo-label">
          {texts.photoWidget.label}
        </span>

        <span className="widget-photo-caption">
          {photo.caption}
        </span>
      </div>
    </button>
  );
}
