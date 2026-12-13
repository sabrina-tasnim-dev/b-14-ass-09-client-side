import { availabilityMeta } from "@/lib/my-services"

export default function AvailabilityStatusBadge({ isAvailable }) {
  const meta = availabilityMeta(isAvailable)

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
    >
      {meta.label}
    </span>
  )
}
