"use client"

import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  LayoutGrid,
  SearchX,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import BookingsFilters from "@/components/dashboard/customer/BookingsFilters"
import BookingsList from "@/components/dashboard/customer/BookingsList"
import BookingDetailsDialog from "@/components/dashboard/customer/BookingDetailsDialog"
import CancelBookingDialog from "@/components/dashboard/customer/CancelBookingDialog"
import {
  BOOKING_SORT_OPTIONS,
  BOOKING_STATUS_FILTERS,
  filterBookings,
  getBookingsSummary,
  sortBookings,
} from "@/lib/customer-dashboard"

const STATUS_VALUES = new Set(BOOKING_STATUS_FILTERS.map((item) => item.value))
const SORT_VALUES = new Set(BOOKING_SORT_OPTIONS.map((item) => item.value))

const summaryCards = [
  {
    key: "total",
    label: "Total Bookings",
    icon: CalendarCheck,
    iconClass: "bg-navy/10 text-navy",
    description: "All repair requests you have submitted",
  },
  {
    key: "active",
    label: "Active Requests",
    icon: Clock,
    iconClass: "bg-orange/10 text-orange",
    description: "Requested, accepted or in progress",
  },
  {
    key: "completed",
    label: "Completed Jobs",
    icon: CheckCircle2,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Repairs finished by technicians",
  },
  {
    key: "cancelled",
    label: "Cancelled Requests",
    icon: XCircle,
    iconClass: "bg-danger/10 text-danger",
    description: "Requests you have cancelled",
  },
]

function readFilters(searchParams) {
  const rawStatus = searchParams.get("status") ?? "all"
  const rawSort = searchParams.get("sort") ?? "newest"

  return {
    q: searchParams.get("q") ?? "",
    status: STATUS_VALUES.has(rawStatus) ? rawStatus : "all",
    sort: SORT_VALUES.has(rawSort) ? rawSort : "newest",
  }
}

function updateParams(patch) {
  const params = new URLSearchParams(window.location.search)
  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === "") params.delete(key)
    else params.set(key, value)
  }
  const query = params.toString()
  window.history.replaceState(
    null,
    "",
    query ? `?${query}` : window.location.pathname
  )
}

export default function CustomerBookingsPage({ bookings }) {
  const searchParams = useSearchParams()
  const filters = useMemo(() => readFilters(searchParams), [searchParams])

  const [bookingList, setBookingList] = useState(bookings)
  const [resetKey, setResetKey] = useState(0)
  const [detailsBooking, setDetailsBooking] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)

  const results = useMemo(
    () => sortBookings(filterBookings(bookingList, filters), filters.sort),
    [bookingList, filters]
  )
  const summary = useMemo(
    () => getBookingsSummary(bookingList),
    [bookingList]
  )

  function handleSearch(query) {
    updateParams({ q: query || null })
  }

  function handleFilterChange(patch) {
    const normalized = { ...patch }
    if (normalized.status === "all") normalized.status = null
    if (normalized.sort === "newest") normalized.sort = null
    updateParams(normalized)
  }

  function handleClearFilters() {
    window.history.replaceState(null, "", window.location.pathname)
    setResetKey((key) => key + 1)
  }

  function handleConfirmCancel(booking) {
    setBookingList((current) =>
      current.map((item) =>
        item.id === booking.id ? { ...item, status: "cancelled" } : item
      )
    )
    setCancelTarget(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-navy">My Bookings</h2>
          <p className="mt-1.5 text-sm text-ash">
            Manage and track all your repair service requests.
          </p>
        </div>
        <Button
          type="button"
          render={<Link href="/services" />}
          nativeButton={false}
          className="h-10 w-fit bg-teal px-4 text-white hover:bg-teal-hover"
        >
          <LayoutGrid aria-hidden="true" />
          Browse Services
        </Button>
      </header>

      <StatsCards stats={summary} cards={summaryCards} />

      <BookingsFilters
        filters={filters}
        resetKey={resetKey}
        onSearch={handleSearch}
        onFilterChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {bookingList.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <SearchX
            className="mx-auto size-10 text-ash"
            aria-hidden="true"
          />
          <h3 className="mt-4 text-base font-semibold text-navy">
            You have no bookings yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Browse FixMate services and book a trusted technician for your
            first repair.
          </p>
          <Button
            type="button"
            render={<Link href="/services" />}
            nativeButton={false}
            className="mt-5 bg-teal text-white hover:bg-teal-hover"
          >
            <LayoutGrid aria-hidden="true" />
            Browse Services
          </Button>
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
            Try a different search term or status, or clear the filters to see
            all your bookings.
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
          onViewDetails={setDetailsBooking}
          onCancelBooking={setCancelTarget}
        />
      )}

      <BookingDetailsDialog
        booking={detailsBooking}
        onClose={() => setDetailsBooking(null)}
      />
      <CancelBookingDialog
        booking={cancelTarget}
        onConfirm={handleConfirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  )
}
