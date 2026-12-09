"use client";

import { useState } from "react";
import Image from "next/image";

// Large service image with an optional thumbnail strip. The mock data has a
// single `image`, so the strip only appears when a service provides an
// `images` array — nothing is hardcoded here.
export default function ServiceGallery({ service }) {
  const images =
    Array.isArray(service.images) && service.images.length > 0
      ? service.images
      : [service.image];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedImage = images[selectedIndex] ?? images[0];

  return (
    <div>
      <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl border border-line bg-white shadow-sm sm:aspect-16/10">
        <Image
          src={selectedImage}
          alt={service.title}
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 66vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`Show image ${index + 1} of ${images.length}`}
              aria-pressed={index === selectedIndex}
              className={`relative aspect-4/3 w-20 overflow-hidden rounded-lg border-2 transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 ${
                index === selectedIndex
                  ? "border-teal"
                  : "border-line opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
