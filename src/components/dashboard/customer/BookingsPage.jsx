"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  LayoutGrid,
  SearchX,
  X,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import BookingsFilters from "@/components/dashboard/customer/BookingsFilters"
import BookingsList from "@/components/dashboard/customer/BookingsList"
import BookingsSkeleton from "@/components/dashboard/customer/BookingsSkeleton"
import BookingDetailsDialog from "@/components/dashboard/customer/BookingDetailsDialog"
import CancelBookingDialog from "@/components/dashboard/customer/CancelBookingDialog"
import { ApiError } from "@/lib/api"
import { startCheckout } from "@/lib/payments"
import { showToast } from "@/components/ui/toast"
import {
  cancelBooking,
  getMyBookings,
  isAuthError,
  toErrorMessage,
} from "@/lib/bookings"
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

export default function CustomerBookingsPage() {
  const searchParams = useSearchParams()
  const filters = useMemo(() => readFilters(searchParams), [searchParams])

  const [loadState, setLoadState] = useState("loading")
  const [loadError, setLoadError] = useState(null)
  const [bookingList, setBookingList] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [resetKey, setResetKey] = useState(0)
  const [detailsBooking, setDetailsBooking] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelState, setCancelState] = useState({ pending: false, error: "" })
  const [payingId, setPayingId] = useState(null)
  const [notice, setNotice] = useState("")

  useEffect(() => {
    let active = true

    getMyBookings()
      .then((list) => {
        if (!active) return
        setBookingList(list)
        setLoadState("ready")
      })
      .catch((error) => {
        if (!active) return
        setLoadError(error)
        setLoadState("error")
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const results = useMemo(
    () =>
      sortBookings(
        filterBookings(bookingList, {
          status: filters.status,
          query: filters.q,
        }),
        filters.sort
      ),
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

  function handleRetry() {
    setLoadError(null)
    setLoadState("loading")
    setReloadKey((key) => key + 1)
  }

  async function handleConfirmCancel(booking) {
    setCancelState({ pending: true, error: "" })

    try {
      const updated = await cancelBooking(booking.id)

      setBookingList((current) =>
        current.map((item) =>
          item.id === booking.id
            ? { ...item, ...(updated ?? { status: "cancelled" }) }
            : item
        )
      )
      setCancelTarget(null)
      setCancelState({ pending: false, error: "" })
      setNotice(`Your ${booking.serviceTitle} booking has been cancelled.`)
    } catch (error) {
      const message = toErrorMessage(
        error,
        "We could not cancel this booking. Please try again."
      )

      // The booking changed elsewhere (e.g. the technician already accepted
      // it): close the dialog and refresh so the list reflects reality.
      if (error instanceof ApiError && (error.status === 409 || error.status === 404)) {
        setCancelTarget(null)
        setCancelState({ pending: false, error: "" })
        handleRetry()
        return
      }

      setCancelState({ pending: false, error: message })
    }
  }

  // Opens Stripe Checkout for a completed, unpaid booking and leaves the
  // page for the session URL returned by the API. The booking is only ever
  // marked as paid by the backend webhook, so an already paid booking
  // reloads the list instead (the Pay Now button disappears with it).
  async function handlePayNow(booking) {
    if (payingId) return
    setPayingId(booking.id)

    try {
      const { url } = await startCheckout(booking.id)
      window.location.assign(url)
    } catch (error) {
      setPayingId(null)

      if (error instanceof ApiError && error.code === "BOOKING_ALREADY_PAID") {
        showToast("You have already paid for this booking!")
        handleRetry()
        return
      }

      showToast(
        toErrorMessage(error, "We could not start checkout. Please try again."),
        { tone: "error" }
      )
    }
  }

  if (loadState === "loading") {
    return <BookingsSkeleton />
  }

  if (loadState === "error") {
    const signedOut = isAuthError(loadError)

    return (
      <div className="flex flex-col gap-6">
        <header>
          <h2 className="text-2xl font-semibold text-navy">My Bookings</h2>
          <p className="mt-1.5 text-sm text-ash">
            Manage and track all your repair service requests.
          </p>
        </header>

        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-navy">
            {signedOut
              ? "Please sign in to view your bookings"
              : "We couldn't load your bookings"}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
            {signedOut
              ? "Your session has expired. Sign in again to see your repair requests."
              : toErrorMessage(
                  loadError,
                  "Something went wrong while fetching your bookings. Please try again."
                )}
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
      </div>
    )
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

      {notice ? (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-teal/30 bg-teal-light px-4 py-3 text-sm text-teal-hover"
        >
          <p className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            {notice}
          </p>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
            className="rounded p-1 text-teal-hover transition-colors hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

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
          onPayBooking={handlePayNow}
          payingId={payingId}
        />
      )}

      <BookingDetailsDialog
        booking={detailsBooking}
        onClose={() => setDetailsBooking(null)}
      />
      <CancelBookingDialog
        booking={cancelTarget}
        isSubmitting={cancelState.pending}
        error={cancelState.error}
        onConfirm={handleConfirmCancel}
        onClose={() => {
          if (cancelState.pending) return
          setCancelState({ pending: false, error: "" })
          setCancelTarget(null)
        }}
      />
    </div>
  )
}
