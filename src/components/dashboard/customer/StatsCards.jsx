import { CalendarCheck, CheckCircle2, Clock, Wallet } from "lucide-react"
import { formatCurrency } from "@/lib/customer-dashboard"

const overviewCards = [
  {
    key: "totalBookings",
    label: "Total Bookings",
    icon: CalendarCheck,
    iconClass: "bg-navy/10 text-navy",
    description: "All repair requests you have submitted",
  },
  {
    key: "activeRequests",
    label: "Active Requests",
    icon: Clock,
    iconClass: "bg-orange/10 text-orange",
    description: "Requested, accepted or in progress",
  },
  {
    key: "completedJobs",
    label: "Completed Jobs",
    icon: CheckCircle2,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Repairs finished by technicians",
  },
  {
    key: "totalPayments",
    label: "Total Payments",
    icon: Wallet,
    iconClass: "bg-emerald-100 text-emerald-700",
    description: "Successfully paid booking amounts",
    isCurrency: true,
  },
]

export default function StatsCards({
  stats,
  cards = overviewCards,
  className = "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4",
  ariaLabel = "Booking statistics",
}) {
  return (
    <section className={className} aria-label={ariaLabel}>
      {cards.map((card) => {
        const Icon = card.icon
        const value = card.isCurrency
          ? formatCurrency(stats[card.key])
          : stats[card.key]
        return (
          <article
            key={card.key}
            className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-ash">{card.label}</p>
                <p className="mt-2 text-3xl font-semibold text-navy">
                  {value}
                </p>
              </div>
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${card.iconClass}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-xs text-ash">{card.description}</p>
          </article>
        )
      })}
    </section>
  )
}
