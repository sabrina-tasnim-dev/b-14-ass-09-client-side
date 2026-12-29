export default function AddServiceSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6" aria-hidden="true">
      <div>
        <span className="block h-8 w-56 animate-pulse rounded-lg bg-line/70" />
        <span className="mt-2 block h-4 w-72 animate-pulse rounded bg-line/70" />
      </div>

      <div className="h-20 animate-pulse rounded-xl border border-line bg-white" />

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="h-16 animate-pulse border-b border-line bg-surface" />
        <div className="space-y-4 px-6 py-5">
          <div className="h-4 w-32 animate-pulse rounded bg-line/70" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="h-16 animate-pulse rounded-lg bg-line/60" />
            <div className="h-16 animate-pulse rounded-lg bg-line/60" />
            <div className="h-16 animate-pulse rounded-lg bg-line/60" />
            <div className="h-16 animate-pulse rounded-lg bg-line/60" />
          </div>
          <div className="h-40 animate-pulse rounded-lg bg-line/60" />
        </div>
      </div>
    </div>
  )
}
