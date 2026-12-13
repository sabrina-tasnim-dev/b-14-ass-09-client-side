import Link from "next/link"
import {
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  Users,
  Wallet,
} from "lucide-react"

const actions = [
  {
    label: "Manage Users",
    description: "Review customer and technician accounts.",
    href: "/dashboard/admin/users",
    icon: Users,
    iconClass: "bg-navy/10 text-navy",
  },
  {
    label: "Review Services",
    description: "Approve or reject new service listings.",
    href: "/dashboard/admin/services",
    icon: ClipboardList,
    iconClass: "bg-teal/10 text-teal-hover",
  },
  {
    label: "View Bookings",
    description: "Track every booking on the platform.",
    href: "/dashboard/admin/bookings",
    icon: CalendarCheck,
    iconClass: "bg-orange/10 text-orange",
  },
  {
    label: "View Transactions",
    description: "Monitor payments and payouts.",
    href: "/dashboard/admin/transactions",
    icon: Wallet,
    iconClass: "bg-emerald-100 text-emerald-700",
  },
]

export default function AdminQuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading">
      <h2
        id="quick-actions-heading"
        className="text-base font-semibold text-navy"
      >
        Quick Actions
      </h2>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-center gap-3 rounded-xl border border-line bg-white p-4 shadow-[0_1px_3px_rgba(36,59,83,0.06)] transition-colors hover:border-teal/40 hover:bg-teal-light/20 outline-none focus-visible:ring-2 focus-visible:ring-teal/50"
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${action.iconClass}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-navy">
                  {action.label}
                </span>
                <span className="mt-0.5 block truncate text-xs text-ash">
                  {action.description}
                </span>
              </span>
              <ArrowRight
                className="size-4 shrink-0 text-ash transition-transform group-hover:translate-x-0.5 group-hover:text-teal-hover"
                aria-hidden="true"
              />
            </Link>
          )
        })}
      </div>
    </section>
  )
}
