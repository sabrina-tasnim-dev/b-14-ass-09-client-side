"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Inbox,
  Lock,
  SearchX,
  Wrench,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import BookingsFilters from "@/components/dashboard/admin/bookings/BookingsFilters"
import BookingsList from "@/components/dashboard/admin/bookings/BookingsList"
import BookingDetailsDialog from "@/components/dashboard/customer/BookingDetailsDialog"
import { useAuth } from "@/hooks/useAuth"
import {
  fetchAdminBookings,
  filterAdminBookings,
  getBookingStats,
  isAuthError,
  isForbiddenError,
  toErrorMessage,
} from "@/lib/admin-bookings"

const EMPTY_FILTERS = {
  q: "",
  status: "all",
  payment: "all",
}

const SIGNED_OUT_COPY = {
  title: "Please sign in to manage bookings",
  message: "Your session has expired. Sign in again to access this page.",
}

const FORBIDDEN_COPY = {
  title: "Administrator access required",
  message:
    "Platform bookings can only be monitored from a FixMate administrator account.",
}

const bookingStatCards = [
  {
    key: "total",
    label: "Total Bookings",
    icon: CalendarCheck,
    iconClass: "bg-navy/10 text-navy",
    description: "All bookings on the platform",
  },
  {
    key: "requested",
    label: "Requested",
    icon: Inbox,
    iconClass: "bg-orange/10 text-orange",
    description: "Awaiting a technician response",
  },
  {
    key: "inProgress",
    label: "In Progress",
    icon: Wrench,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Jobs currently being worked on",
  },
  {
    key: "completed",
    label: "Completed",
    icon: CheckCircle2,
    iconClass: "bg-emerald-100 text-emerald-700",
    description: "Bookings finished successfully",
  },
  {
    key: "cancelled",
    label: "Cancelled",
    icon: XCircle,
    iconClass: "bg-danger/10 text-danger",
    description: "Bookings called off before completion",
  },
]

const PAGE_HEADER = (
  <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div className="min-w-0">
      <h2 className="text-2xl font-semibold text-navy">Manage Bookings</h2>
      <p className="mt-1.5 text-sm text-ash">
        Monitor every booking across the platform, from requested jobs to
        completed and cancelled repairs, with payment states at a glance.
      </p>
    </div>
  </header>
)

function BookingsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="h-14 w-56 animate-pulse rounded-lg bg-line" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {bookingStatCards.map((card) => (
          <span
            key={card.key}
            className="h-28 animate-pulse rounded-xl border border-line bg-white"
          />
        ))}
      </div>
      <span className="h-28 animate-pulse rounded-xl border border-line bg-white" />
      <span className="h-80 animate-pulse rounded-xl border border-line bg-white" />
    </div>
  )
}

function StatusCard({ icon, iconClass, title, message, children }) {
  return (
    <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
      <span
        className={`mx-auto flex size-12 items-center justify-center rounded-full ${iconClass}`}
      >
        {icon}
      </span>
      <h3 className="mt-4 text-base font-semibold text-navy">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
        {message}
      </p>
      {children ? <div className="mt-5 flex justify-center">{children}</div> : null}
    </div>
  )
}

// Read-only monitoring page: the admin can search, filter and inspect any
// booking on the platform, but booking and payment statuses are never
// changed from here.
export default function AdminBookingsPage() {
  const auth = useAuth()
  const [bookingList, setBookingList] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [loadedKey, setLoadedKey] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [details, setDetails] = useState(null)

  const isAdmin =
    auth.status === "authenticated" && auth.user?.role === "admin"
  // Identifies whose list is currently loaded, so switching accounts never
  // shows the previous session's bookings.
  const sessionKey =
    auth.status === "authenticated"
      ? `${auth.user?.email ?? ""}:${auth.user?.role ?? ""}`
      : ""

  // The list can only be fetched once the session is known: the API attaches
  // the JWT itself, so a request fired too early would fail as
  // unauthenticated. All setState happens inside the async callbacks.
  useEffect(() => {
    if (!isAdmin) return undefined

    let active = true

    fetchAdminBookings()
      .then((list) => {
        if (!active) return
        setBookingList(list)
        setLoadError(null)
        setLoadedKey(sessionKey)
      })
      .catch((error) => {
        if (!active) return
        setLoadError(error)
        setLoadedKey("")
      })

    return () => {
      active = false
    }
  }, [isAdmin, sessionKey, reloadKey])

  const status =
    auth.status === "loading"
      ? "loading"
      : auth.status !== "authenticated"
        ? "signed-out"
        : auth.user?.role !== "admin"
          ? "forbidden"
          : isAuthError(loadError)
            ? "signed-out"
            : isForbiddenError(loadError)
              ? "forbidden"
              : loadError
                ? "error"
                : loadedKey !== sessionKey
                  ? "loading"
                  : "ready"

  const stats = getBookingStats(bookingList)
  const results = useMemo(
    () => filterAdminBookings(bookingList, filters),
    [bookingList, filters]
  )

  function handleFilterChange(patch) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function handleClearFilters() {
    setFilters(EMPTY_FILTERS)
  }

  function handleRetry() {
    setLoadError(null)
    setLoadedKey("")
    setReloadKey((key) => key + 1)
  }

  if (status === "loading") {
    return <BookingsSkeleton />
  }

  if (status === "signed-out") {
    return (
      <div className="flex flex-col gap-6">
        {PAGE_HEADER}
        <StatusCard
          icon={<AlertTriangle className="size-6" aria-hidden="true" />}
          iconClass="bg-danger/10 text-danger"
          title={SIGNED_OUT_COPY.title}
          message={SIGNED_OUT_COPY.message}
        >
          <Button
            type="button"
            render={<Link href="/sign-in" />}
            nativeButton={false}
            className="bg-teal text-white hover:bg-teal-hover"
          >
            Sign In
          </Button>
        </StatusCard>
      </div>
    )
  }

  if (status === "forbidden") {
    return (
      <div className="flex flex-col gap-6">
        {PAGE_HEADER}
        <StatusCard
          icon={<Lock className="size-6" aria-hidden="true" />}
          iconClass="bg-amber-100 text-amber-700"
          title={FORBIDDEN_COPY.title}
          message={FORBIDDEN_COPY.message}
        >
          <Button
            type="button"
            render={<Link href="/dashboard" />}
            nativeButton={false}
            variant="outline"
            className="border-line bg-white text-navy hover:bg-surface"
          >
            Back to Dashboard
          </Button>
        </StatusCard>
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="flex flex-col gap-6">
        {PAGE_HEADER}
        <StatusCard
          icon={<AlertTriangle className="size-6" aria-hidden="true" />}
          iconClass="bg-danger/10 text-danger"
          title="We couldn&apos;t load your bookings"
          message={toErrorMessage(
            loadError,
            "Something went wrong while fetching the booking list. Please try again."
          )}
        >
          <Button
            type="button"
            onClick={handleRetry}
            className="bg-teal text-white hover:bg-teal-hover"
          >
            Try Again
          </Button>
        </StatusCard>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold text-navy">Manage Bookings</h2>
          <p className="mt-1.5 text-sm text-ash">
            Monitor every booking across the platform, from requested jobs to
            completed and cancelled repairs, with payment states at a glance.
          </p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-navy shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <CalendarCheck className="size-4 text-teal" aria-hidden="true" />
          {stats.total} total {stats.total === 1 ? "booking" : "bookings"}
        </span>
      </header>

      <StatsCards
        stats={stats}
        cards={bookingStatCards}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
        ariaLabel="Booking statistics"
      />

      <BookingsFilters
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {bookingList.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <CalendarCheck
            className="mx-auto size-10 text-ash"
            aria-hidden="true"
          />
          <h3 className="mt-4 text-base font-semibold text-navy">
            No bookings yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Bookings made by customers across the platform will appear here
            once they start rolling in.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <SearchX
            className="mx-auto size-10 text-ash"
            aria-hidden="true"
          />
          <h3 className="mt-4 text-base font-semibold text-navy">
            No bookings match your filters
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Try a different search term, status or payment filter, or clear
            the filters to see every booking.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={handleClearFilters}
            className="mt-5"
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <BookingsList
          bookings={results}
          onViewDetails={setDetails}
        />
      )}

      <BookingDetailsDialog
        booking={details}
        onClose={() => setDetails(null)}
      />
    </div>
  )
}
