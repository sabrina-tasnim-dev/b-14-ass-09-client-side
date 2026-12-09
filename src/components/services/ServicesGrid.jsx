import ServiceCard from "./ServiceCard";

const gridClass = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";

function ServiceCardSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
      aria-hidden="true"
    >
      <div className="aspect-4/3 w-full animate-pulse bg-line" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-24 animate-pulse rounded-full bg-line" />
        <div className="h-6 w-3/4 animate-pulse rounded bg-line" />
        <div className="h-4 w-full animate-pulse rounded bg-line" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-line" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-line" />
        <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
          <div className="h-5 w-20 animate-pulse rounded bg-line" />
          <div className="h-9 w-32 animate-pulse rounded-lg bg-line" />
        </div>
      </div>
    </div>
  );
}

// Responsive service grid: 1 column on mobile, 2 on tablet, 3 on desktop.
// While `loading` is true it renders skeleton cards instead — the same
// skeleton will be reused when this data comes from the API.
export default function ServicesGrid({ services, loading = false }) {
  if (loading) {
    return (
      <div className={gridClass}>
        {Array.from({ length: 6 }, (_, index) => (
          <ServiceCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  return (
    <div className={gridClass}>
      {services.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </div>
  );
}
