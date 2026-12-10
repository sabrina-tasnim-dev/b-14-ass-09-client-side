export default function PaymentsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div>
        <span className="block h-8 w-56 animate-pulse rounded-lg bg-line/70" />
        <span className="mt-2 block h-4 w-80 animate-pulse rounded bg-line/70" />
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="h-16 animate-pulse border-b border-line bg-surface" />
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-16 animate-pulse border-b border-line last:border-b-0"
          />
        ))}
      </div>
    </div>
  )
}
