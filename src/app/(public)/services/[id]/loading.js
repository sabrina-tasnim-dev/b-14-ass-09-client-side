// Instant loading state for /services/[id] while GET /api/services/:id is
// being fetched. Mirrors the layout of the details page (breadcrumb, gallery,
// booking panel, description and technician sections).
export default function ServiceDetailsLoading() {
  return (
    <div className="py-8 sm:py-10 lg:py-12" aria-hidden="true">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* Breadcrumb skeleton */}
        <div className="h-5 w-56 animate-pulse rounded bg-line" />

        {/* Two columns on desktop: service content + booking panel. */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-10">
          <div className="lg:col-span-2">
            <div className="aspect-4/3 w-full animate-pulse rounded-2xl border border-line bg-line sm:aspect-16/10" />

            <div className="mt-6 space-y-3">
              <div className="h-6 w-32 animate-pulse rounded-full bg-line" />
              <div className="h-8 w-4/5 animate-pulse rounded bg-line sm:h-10" />
              <div className="h-5 w-full animate-pulse rounded bg-line" />
              <div className="h-5 w-5/6 animate-pulse rounded bg-line" />
              <div className="flex flex-wrap gap-2 pt-2">
                <div className="h-7 w-24 animate-pulse rounded-full bg-line" />
                <div className="h-7 w-28 animate-pulse rounded-full bg-line" />
                <div className="h-7 w-20 animate-pulse rounded-full bg-line" />
              </div>
            </div>
          </div>

          {/* Booking panel skeleton */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
              <div className="h-4 w-24 animate-pulse rounded bg-line" />
              <div className="mt-3 h-9 w-40 animate-pulse rounded bg-line" />
              <div className="mt-5 space-y-4 border-t border-line pt-5">
                <div className="h-4 w-4/5 animate-pulse rounded bg-line" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-line" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-line" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-line" />
              </div>
              <div className="mt-5 h-6 w-40 animate-pulse rounded-full bg-line" />
              <div className="mt-5 h-11 w-full animate-pulse rounded-lg bg-line" />
            </div>
          </div>
        </div>

        {/* Description skeleton */}
        <div className="mt-12 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <div className="h-7 w-64 animate-pulse rounded bg-line" />
          <div className="mt-4 space-y-3">
            <div className="h-5 w-full animate-pulse rounded bg-line" />
            <div className="h-5 w-11/12 animate-pulse rounded bg-line" />
          </div>
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            {[0, 1].map((column) => (
              <div key={column} className="space-y-3">
                <div className="h-5 w-52 animate-pulse rounded bg-line" />
                <div className="h-4 w-full animate-pulse rounded bg-line" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-line" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-line" />
              </div>
            ))}
          </div>
        </div>

        {/* Technician skeleton */}
        <div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <div className="h-7 w-60 animate-pulse rounded bg-line" />
          <div className="mt-6 flex items-center gap-5">
            <div className="size-16 animate-pulse rounded-full bg-line" />
            <div className="space-y-2">
              <div className="h-5 w-44 animate-pulse rounded bg-line" />
              <div className="h-4 w-56 animate-pulse rounded bg-line" />
              <div className="h-4 w-64 animate-pulse rounded bg-line" />
            </div>
          </div>
        </div>

        {/* Related services skeleton */}
        <div className="mt-12 space-y-4 sm:mt-16">
          <div className="h-4 w-36 animate-pulse rounded bg-line" />
          <div className="h-7 w-56 animate-pulse rounded bg-line" />
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((card) => (
              <div
                key={card}
                className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
              >
                <div className="aspect-4/3 w-full animate-pulse bg-line" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-24 animate-pulse rounded-full bg-line" />
                  <div className="h-6 w-3/4 animate-pulse rounded bg-line" />
                  <div className="h-4 w-full animate-pulse rounded bg-line" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-line" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
