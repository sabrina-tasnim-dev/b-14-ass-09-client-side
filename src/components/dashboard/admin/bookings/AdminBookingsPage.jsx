"use client"

import { useMemo, useState } from "react"
import {
  CalendarCheck,
  CheckCircle2,
  Inbox,
  SearchX,
  Wrench,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import BookingsFilters from "@/components/dashboard/admin/bookings/BookingsFilters"
import BookingsList from "@/components/dashboard/admin/bookings/BookingsList"
import BookingDetailsDialog from "@/components/dashboard/customer/BookingDetailsDialog"
import { filterAdminBookings, getBookingStats } from "@/lib/admin-bookings"

const EMPTY_FILTERS = {
  q: "",
  status: "all",
  payment: "all",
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

// Read-only monitoring page: the admin can search, filter and inspect any
// booking on the platform, but booking and payment statuses are never
// changed from here.
export default function AdminBookingsPage({ bookings }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [details, setDetails] = useState(null)

  const stats = getBookingStats(bookings)
  const results = useMemo(
    () => filterAdminBookings(bookings, filters),
    [bookings, filters]
  )

  function handleFilterChange(patch) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function handleClearFilters() {
    setFilters(EMPTY_FILTERS)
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

      {bookings.length === 0 ? (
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
