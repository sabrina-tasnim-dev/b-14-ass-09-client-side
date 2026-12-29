"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Inbox,
  Users,
  Wallet,
  Wrench,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import { ApiError } from "@/lib/api"
import { fetchAdminStats } from "@/lib/admin-stats"

const statCards = [
  {
    key: "totalUsers",
    label: "Total Users",
    icon: Users,
    iconClass: "bg-navy/10 text-navy",
    description: "Customer and technician accounts on FixMate",
  },
  {
    key: "totalTechnicians",
    label: "Total Technicians",
    icon: Wrench,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Technicians offering services on the platform",
  },
  {
    key: "pendingServices",
    label: "Pending Services",
    icon: ClipboardList,
    iconClass: "bg-orange/10 text-orange",
    description: "Listings waiting for your approval",
  },
  {
    key: "totalBookings",
    label: "Total Bookings",
    icon: CalendarCheck,
    iconClass: "bg-navy/10 text-navy",
    description: "Every repair request made on FixMate",
  },
  {
    key: "completedBookings",
    label: "Completed Bookings",
    icon: CheckCircle2,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Repairs finished by technicians",
  },
  {
    key: "totalRevenue",
    label: "Total Revenue",
    icon: Wallet,
    iconClass: "bg-emerald-100 text-emerald-700",
    description: "Sum of all successful payments",
    isCurrency: true,
  },
]

const GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"

function StatsSkeleton() {
  return (
    <section className={GRID_CLASS} aria-label="Platform statistics" aria-busy="true">
      {statCards.map((card) => (
        <span
          key={card.key}
          className="h-28 animate-pulse rounded-xl border border-line bg-white"
        />
      ))}
    </section>
  )
}

export default function AdminStatsCards() {
  const [status, setStatus] = useState("loading")
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    fetchAdminStats()
      .then((result) => {
        if (!active) return
        setStats(result)
        setStatus("ready")
      })
      .catch((caught) => {
        if (!active) return
        setError(caught)
        setStatus("error")
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  function handleRetry() {
    setError(null)
    setStatus("loading")
    setReloadKey((key) => key + 1)
  }

  if (status === "loading") {
    return <StatsSkeleton />
  }

  if (status === "error") {
    const signedOut = error instanceof ApiError && error.status === 401
    const forbidden = error instanceof ApiError && error.status === 403

    return (
      <div
        className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
        role="alert"
      >
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
          <AlertTriangle className="size-6" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-base font-semibold text-navy">
          {signedOut
            ? "Please sign in to view dashboard statistics"
            : forbidden
              ? "Administrator access required"
              : "We couldn't load your statistics"}
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
          {signedOut
            ? "Your session has expired. Sign in again to see the FixMate overview."
            : forbidden
              ? "This dashboard is only available to FixMate administrators."
              : error instanceof Error && error.message
                ? error.message
                : "Something went wrong while fetching the platform statistics. Please try again."}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            onClick={handleRetry}
            className="bg-teal text-white hover:bg-teal-hover"
          >
            Try Again
          </Button>
          {signedOut ? (
            <Button
              type="button"
              render={<Link href="/sign-in" />}
              nativeButton={false}
              variant="outline"
              className="border-line bg-white text-navy hover:bg-surface"
            >
              Sign In
            </Button>
          ) : null}
        </div>
      </div>
    )
  }

  const isEmpty = Object.values(stats).every((value) => value === 0)

  if (isEmpty) {
    return (
      <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
        <Inbox className="mx-auto size-10 text-ash" aria-hidden="true" />
        <h3 className="mt-4 text-base font-semibold text-navy">
          No platform activity yet
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
          User accounts, service listings, bookings and revenue will appear
          here as soon as people start using FixMate.
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={handleRetry}
          className="mt-5 border-line bg-white text-navy hover:bg-surface"
        >
          Refresh
        </Button>
      </div>
    )
  }

  return (
    <StatsCards
      stats={stats}
      cards={statCards}
      className={GRID_CLASS}
      ariaLabel="Platform statistics"
    />
  )
}
