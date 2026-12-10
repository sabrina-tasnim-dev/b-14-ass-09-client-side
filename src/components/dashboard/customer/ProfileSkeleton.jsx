export default function ProfileSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6" aria-hidden="true">
      <div>
        <span className="block h-8 w-40 animate-pulse rounded-lg bg-line/70" />
        <span className="mt-2 block h-4 w-80 animate-pulse rounded bg-line/70" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-line bg-white p-6">
          <span className="block h-4 w-32 animate-pulse rounded bg-line/70" />
          <div className="mt-6 flex flex-col items-center">
            <span className="size-28 animate-pulse rounded-full bg-line/70" />
            <span className="mt-4 block h-4 w-36 animate-pulse rounded bg-line/70" />
            <span className="mt-2 block h-3 w-48 animate-pulse rounded bg-line/70" />
            <span className="mt-3 block h-5 w-20 animate-pulse rounded-full bg-line/70" />
          </div>
          <span className="mt-6 block h-10 w-full animate-pulse rounded-lg bg-line/70" />
          <span className="mt-3 block h-16 w-full animate-pulse rounded-lg bg-line/70" />
        </div>

        <div className="rounded-xl border border-line bg-white p-6 xl:col-span-2">
          <span className="block h-4 w-44 animate-pulse rounded bg-line/70" />
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex flex-col gap-2">
                <span className="block h-3.5 w-24 animate-pulse rounded bg-line/70" />
                <span className="block h-10 w-full animate-pulse rounded-lg bg-line/70" />
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            <span className="block h-10 w-36 animate-pulse rounded-lg bg-line/70" />
            <span className="block h-10 w-24 animate-pulse rounded-lg bg-line/70" />
          </div>
        </div>
      </div>
    </div>
  )
}
