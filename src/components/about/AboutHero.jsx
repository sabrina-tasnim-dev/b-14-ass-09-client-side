import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function AboutHero() {
  return (
    <section className="relative overflow-hidden bg-surface py-12 sm:py-14 lg:py-20">
      {/* Soft background glows for a little depth. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-24 -top-28 size-72 rounded-full bg-teal-light blur-3xl" />
        <div className="absolute -bottom-32 -left-24 size-72 rounded-full bg-orange/10 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Left: label, heading, description and action */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal sm:text-sm">
              ABOUT FIXMATE
            </p>

            <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-navy sm:text-4xl lg:text-5xl">
              Making Home Repairs Easier and More Reliable
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ash sm:text-lg">
              FixMate connects customers with skilled technicians to make home
              repair and maintenance simpler.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/services"
                className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-teal px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-teal/25 transition duration-200 hover:-translate-y-0.5 hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
              >
                Explore Our Services
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right: professional home repair photo */}
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute -right-4 -top-4 size-24 rounded-3xl bg-teal/15 sm:size-32"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-5 -left-5 size-16 rounded-2xl bg-orange/20 sm:size-20"
            />

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-line shadow-2xl shadow-navy/15">
              <Image
                src="/about/technician-at-work.jpg"
                alt="Electrician in a hard hat wiring a wall-mounted electrical switch"
                fill
                priority
                sizes="(max-width: 1023px) calc(100vw - 2rem), 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
