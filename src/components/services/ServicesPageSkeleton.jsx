import ServicesGrid from "./ServicesGrid";

// Full-page loading skeleton. Used as the Suspense fallback for the /services
// route and as the loading state inside ServicesPage while the service data
// is being fetched (the same skeleton will work once the API is connected).
export default function ServicesPageSkeleton() {
  return (
    <div className="py-12 sm:py-14 lg:py-16" aria-hidden="true">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* Header skeleton */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto h-4 w-28 animate-pulse rounded-full bg-line" />
          <div className="mx-auto mt-4 h-8 w-4/5 animate-pulse rounded-lg bg-line sm:h-10" />
          <div className="mx-auto mt-4 h-5 w-3/4 animate-pulse rounded bg-line" />
        </div>

        {/* Search & filter card skeleton */}
        <div className="mt-8 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-6">
          <div className="h-11 w-full animate-pulse rounded-lg bg-line" />
          <div className="mt-5 flex flex-wrap gap-2">
            {Array.from({ length: 7 }, (_, index) => (
              <div
                key={index}
                className="h-8 w-24 animate-pulse rounded-full bg-line"
              />
            ))}
          </div>
          <div className="mt-5 h-px w-full bg-line" />
          <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-5">
            <div className="space-y-2.5">
              <div className="h-3 w-24 animate-pulse rounded bg-line" />
              <div className="flex gap-2">
                <div className="h-8 w-16 animate-pulse rounded-full bg-line" />
                <div className="h-8 w-28 animate-pulse rounded-full bg-line" />
                <div className="h-8 w-32 animate-pulse rounded-full bg-line" />
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="h-3 w-16 animate-pulse rounded bg-line" />
              <div className="h-9 w-48 animate-pulse rounded-lg bg-line" />
            </div>
            <div className="space-y-2.5">
              <div className="h-3 w-24 animate-pulse rounded bg-line" />
              <div className="h-5 w-44 animate-pulse rounded bg-line" />
            </div>
          </div>
        </div>

        {/* Results skeleton */}
        <div className="mt-8">
          <div className="h-4 w-32 animate-pulse rounded bg-line" />
          <div className="mt-4">
            <ServicesGrid services={[]} loading />
          </div>
        </div>
      </div>
    </div>
  );
}
