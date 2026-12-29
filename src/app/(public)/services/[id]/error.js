"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// Rendered when GET /api/services/:id fails (API down, bad response, ...).
// Unknown ids never reach here: the page calls notFound() for those.
export default function ServiceDetailsError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-xl px-4 text-center sm:px-6">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-danger/10 text-danger">
          <AlertTriangle className="size-7" aria-hidden="true" />
        </span>

        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-teal">
          Error
        </p>
        <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          We couldn&apos;t load this service
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ash">
          Something went wrong while fetching the service details. Please try
          again, or browse all services to find another repair option.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={() => retry()} className="h-10 px-5">
            Try Again
          </Button>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-lg border border-teal px-5 py-2.5 text-sm font-semibold text-teal transition duration-200 hover:bg-teal hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
          >
            Browse All Services
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
