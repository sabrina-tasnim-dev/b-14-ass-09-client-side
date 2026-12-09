"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "cn";

const SWIPE_THRESHOLD_PX = 50;

function SlideHeading({ title, accent }) {
  if (!accent || !title.includes(accent)) return title;

  const [before, after] = title.split(accent);

  return (
    <>
      {before}
      <span className="text-orange">{accent}</span>
      {after}
    </>
  );
}

export default function ImageSlider({
  images,
  intervalMs = 5000,
  className,
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef(null);
  const count = images.length;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || count <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [paused, reducedMotion, count, intervalMs, index]);

  const goTo = useCallback(
    (nextIndex) => setIndex(((nextIndex % count) + count) % count),
    [count],
  );

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1);
    }
  };

  const handleTouchStart = (event) => {
    setPaused(true);
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    setPaused(false);
    if (touchStartX.current === null) return;
    const deltaX = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
    if (deltaX < 0) goTo(index + 1);
    else goTo(index - 1);
  };

  return (
    <div
      className={cn("w-full", className)}
      role="region"
      aria-roledescription="carousel"
      aria-label="FixMate repair services"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
    >
      <div className="relative overflow-hidden rounded-2xl border border-line bg-navy/5 shadow-xl shadow-navy/10">
        <div className="relative aspect-[4/5] w-full sm:aspect-[16/9] lg:aspect-[16/7]">
          {images.map((image, imageIndex) => (
            <div
              key={image.src}
              aria-hidden={imageIndex !== index}
              inert={imageIndex !== index}
              className={cn(
                "absolute inset-0 transition-opacity ease-in-out",
                reducedMotion
                  ? "duration-0"
                  : "duration-700",
                imageIndex === index ? "opacity-100" : "opacity-0",
              )}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 640px) calc(100vw - 2rem), (max-width: 1280px) calc(100vw - 3rem), 1232px"
                className="object-cover"
                preload={imageIndex === 0}
                loading={imageIndex === 0 ? "eager" : "lazy"}
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/70 to-navy/10"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/50 to-transparent sm:hidden"
              />

              {image.title && (
                <div className="absolute inset-0 flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14">
                  <p className="text-xs font-semibold uppercase tracking-widest text-teal-light sm:text-sm">
                    FixMate Home Services
                  </p>

                  <h2 className="mt-3 max-w-xl font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                    <SlideHeading title={image.title} accent={image.accent} />
                  </h2>

                  <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80 sm:text-base lg:max-w-lg lg:text-lg">
                    {image.description}
                  </p>

                  <Link
                    href={image.href}
                    className="mt-5 inline-flex w-fit items-center gap-2 rounded-lg bg-teal px-5 py-2.5 text-sm font-semibold text-white transition duration-200 hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-light focus-visible:ring-offset-2"
                  >
                    {image.cta}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => goTo(index - 1)}
              className="absolute bottom-4 right-16 hidden rounded-full bg-navy/55 p-2 text-white transition hover:bg-navy/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-light/70 sm:block"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => goTo(index + 1)}
              className="absolute bottom-4 right-4 hidden rounded-full bg-navy/55 p-2 text-white transition hover:bg-navy/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-light/70 sm:block"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {images.map((image, imageIndex) => (
            <button
              key={image.src}
              type="button"
              aria-label={`Go to slide ${imageIndex + 1}`}
              aria-current={imageIndex === index}
              onClick={() => goTo(imageIndex)}
              className={cn(
                "h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2",
                imageIndex === index
                  ? "w-6 bg-teal"
                  : "w-2 bg-navy/25 hover:bg-navy/40",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
