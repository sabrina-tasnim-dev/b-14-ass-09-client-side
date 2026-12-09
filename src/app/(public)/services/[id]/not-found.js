import Link from "next/link";
import { ArrowRight, SearchX } from "lucide-react";

// Rendered when notFound() is thrown by /services/[id] (unknown id).
export default function ServiceNotFound() {
  return (
    <div className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-xl px-4 text-center sm:px-6">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-teal-light text-teal">
          <SearchX className="size-7" aria-hidden="true" />
        </span>

        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-teal">
          Error 404
        </p>
        <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Service Not Found
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ash">
          The service you are looking for does not exist or is no longer
          listed. Browse all services to find another repair option.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-lg bg-teal px-5 py-2.5 text-sm font-semibold text-white transition duration-200 hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 focus-visible:ring-offset-2"
          >
            Browse All Services
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-teal px-5 py-2.5 text-sm font-semibold text-teal transition duration-200 hover:bg-teal hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
