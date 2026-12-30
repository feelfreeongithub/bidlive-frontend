import { useState } from "react";
import { ImageOff } from "lucide-react";

// Big image on top, clickable thumbnails below
export default function ImageGallery({ images = [], title }) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-4/3 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
        <ImageOff size={32} />
      </div>
    );
  }

  // Keep the index valid even if the images list changes
  const index = Math.min(active, images.length - 1);

  return (
    <div className="flex flex-col gap-3">
      <div className="aspect-4/3 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
        <img
          src={images[index].url}
          alt={`${title} – image ${index + 1}`}
          className="h-full w-full object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="flex gap-2.5">
          {images.map((img, i) => (
            <button
              key={img.publicId || img.url}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === index}
              className={`h-16 w-20 overflow-hidden rounded-lg border-2 transition ${
                i === index
                  ? "border-brand"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={img.url}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
