import Link from "next/link"
import { Wrench } from "lucide-react"

export default function AuthHeader({ title, description }) {
  return (
    <div className="mb-8 text-center">
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-teal/50"
        aria-label="FixMate home"
      >
        <span className="flex size-9 items-center justify-center rounded-lg bg-teal text-white">
          <Wrench className="size-5" aria-hidden="true" />
        </span>
        <span className="text-lg font-semibold tracking-tight text-navy">
          FixMate
        </span>
      </Link>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-navy">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ash">{description}</p>
    </div>
  )
}
