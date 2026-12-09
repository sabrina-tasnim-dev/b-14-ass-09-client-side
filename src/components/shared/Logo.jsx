import Link from "next/link"
import { Wrench } from "lucide-react"
import { cn } from "cn"

const baseLinkClass =
  "inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-teal-light/70"

export default function Logo({ linkClassName, wordmarkClassName = "text-white" }) {
  return (
    <Link
      href="/"
      className={cn(baseLinkClass, linkClassName)}
      aria-label="FixMate home"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-teal text-white">
        <Wrench className="size-5" aria-hidden="true" />
      </span>
      <span
        className={cn("text-lg font-semibold tracking-tight", wordmarkClassName)}
      >
        FixMate
      </span>
    </Link>
  )
}
