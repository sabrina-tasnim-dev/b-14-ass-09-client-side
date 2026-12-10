import {
  BOOKING_STATUS_ORDER,
  bookingStatusMeta,
} from "@/lib/customer-dashboard"

const statusTrackColors = {
  requested: "bg-orange",
  accepted: "bg-teal",
  "in-progress": "bg-navy",
  completed: "bg-emerald-500",
  rejected: "bg-danger",
  cancelled: "bg-ash/40",
}

export default function BookingStatusOverview({ statusCounts, total }) {
  return (
    <section className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold text-navy">
          Booking Status Overview
        </h2>
        <span className="text-xs text-ash">{total} bookings total</span>
      </div>

      <ul className="mt-4 flex flex-col gap-3.5">
        {BOOKING_STATUS_ORDER.map((status) => {
          const entry = statusCounts.find((item) => item.status === status)
          const count = entry?.count ?? 0
          const percent = total > 0 ? Math.round((count / total) * 100) : 0
          return (
            <li key={status}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-navy">
                  {bookingStatusMeta(status).label}
                </span>
                <span className="text-ash">
                  {count} {count === 1 ? "booking" : "bookings"}
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
                <div
                  className={`h-full rounded-full ${statusTrackColors[status]}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
