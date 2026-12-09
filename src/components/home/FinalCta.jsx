import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-navy py-14 sm:py-16 lg:py-20">
      {/* Soft background glows for a little depth. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-24 -top-24 size-72 rounded-full bg-teal/25 blur-3xl" />
        <div className="absolute -bottom-28 -left-20 size-72 rounded-full bg-orange/15 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 size-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal/10 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-orange">
            Get Started Today
          </p>

          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
            Ready to Fix What Matters?
          </h2>

          <p className="mt-4 text-base leading-relaxed text-white/70 sm:text-lg">
            From small repairs to essential home maintenance, find the right
            professional and get your job done with FixMate.
          </p>

          <Link
            href="/services"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-teal px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-teal/30 transition duration-200 hover:-translate-y-0.5 hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-light focus-visible:ring-offset-2 focus-visible:ring-offset-navy-dark"
          >
            Explore Services
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>

          <p className="mt-6 text-sm leading-relaxed text-white/60 sm:text-base">
            {"Need professional repair help? We're here to make it easier."}
          </p>
        </div>
      </div>
    </section>
  );
}
