export default function BookingsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="block h-8 w-48 animate-pulse rounded-lg bg-line/70" />
          <span className="mt-2 block h-4 w-72 animate-pulse rounded bg-line/70" />
        </div>
        <span className="h-10 w-36 animate-pulse rounded-lg bg-line/70" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <span
            key={index}
            className="h-28 animate-pulse rounded-xl border border-line bg-white"
          />
        ))}
      </div>

      <div className="h-44 animate-pulse rounded-xl border border-line bg-white" />

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="h-14 animate-pulse border-b border-line bg-surface" />
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-20 animate-pulse border-b border-line last:border-b-0"
          />
        ))}
      </div>
    </div>
  )
}
