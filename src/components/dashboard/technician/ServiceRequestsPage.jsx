"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Inbox,
  Lock,
  SearchX,
  X,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import ServiceRequestsFilters from "@/components/dashboard/technician/ServiceRequestsFilters"
import ServiceRequestsList from "@/components/dashboard/technician/ServiceRequestsList"
import RequestDetailsDialog from "@/components/dashboard/technician/RequestDetailsDialog"
import CompleteRequestDialog from "@/components/dashboard/technician/CompleteRequestDialog"
import { useAuth } from "@/hooks/useAuth"
import { ApiError } from "@/lib/api"
import {
  acceptBooking,
  completeBooking,
  getTechnicianRequests,
  isAuthError,
  isForbiddenError,
  rejectBooking,
  startBooking,
  toErrorMessage,
} from "@/lib/bookings"
import {
  filterServiceRequests,
  getServiceRequestSummary,
} from "@/lib/service-requests"

const EMPTY_FILTERS = {
  q: "",
  status: "all",
  date: "",
}

const SIGNED_OUT_COPY = {
  title: "Please sign in to view your requests",
  message: "Your session has expired. Sign in again to manage your requests.",
}

const FORBIDDEN_COPY = {
  title: "Technician account required",
  message:
    "Booking requests can only be reviewed from a technician account. Switch to your technician profile to continue.",
}

const summaryCards = [
  {
    key: "requested",
    label: "Requested",
    icon: Inbox,
    iconClass: "bg-orange/10 text-orange",
    description: "Requests waiting for your response",
  },
  {
    key: "accepted",
    label: "Accepted",
    icon: CheckCircle2,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Confirmed, work not started yet",
  },
  {
    key: "inProgress",
    label: "In Progress",
    icon: Clock,
    iconClass: "bg-navy/10 text-navy",
    description: "Jobs currently underway",
  },
  {
    key: "completed",
    label: "Completed",
    icon: BadgeCheck,
    iconClass: "bg-emerald-100 text-emerald-700",
    description: "Jobs finished and delivered",
  },
  {
    key: "rejected",
    label: "Rejected",
    icon: XCircle,
    iconClass: "bg-danger/10 text-danger",
    description: "Requests you have declined",
  },
]

export default function ServiceRequestsPage() {
  const auth = useAuth()
  const [requestList, setRequestList] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [loadedKey, setLoadedKey] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [detailsRequest, setDetailsRequest] = useState(null)
  const [completeTarget, setCompleteTarget] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState(null)
  // Mirrors busyId synchronously so a double click cannot fire two decisions
  // before React re-renders with the request already updated.
  const busyRef = useRef(false)

  const isTechnician =
    auth.status === "authenticated" && auth.user?.role === "technician"
  // Identifies whose list is currently loaded, so switching accounts never
  // shows the previous technician's requests.
  const sessionKey =
    auth.status === "authenticated"
      ? `${auth.user?.email ?? ""}:${auth.user?.role ?? ""}`
      : ""

  // The list can only be fetched once the session is known: the API attaches
  // the JWT itself, so a request fired too early would fail as
  // unauthenticated. All setState happens inside the async callbacks.
  useEffect(() => {
    if (!isTechnician) return undefined

    let active = true

    getTechnicianRequests()
      .then((list) => {
        if (!active) return
        setRequestList(list)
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
  }, [isTechnician, sessionKey, reloadKey])

  const status =
    auth.status === "loading"
      ? "loading"
      : auth.status !== "authenticated"
        ? "signed-out"
        : auth.user?.role !== "technician"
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

  const results = useMemo(
    () => filterServiceRequests(requestList, filters),
    [requestList, filters]
  )
  const summary = useMemo(
    () => getServiceRequestSummary(requestList),
    [requestList]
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

  // Accept, Reject, Start Work and Complete are the decisions backed by the
  // API; the booking is written to MongoDB and the list shows the server's
  // response.
  async function handleDecision(request, decide, successMessage) {
    if (busyRef.current) return

    busyRef.current = true
    setBusyId(request.id)

    try {
      const updated = await decide(request.id)
      setRequestList((current) =>
        current.map((item) =>
          item.id === request.id ? { ...item, ...(updated ?? {}) } : item
        )
      )
      setNotice({ tone: "success", message: successMessage })
    } catch (error) {
      // The booking changed under us (already decided, cancelled or gone):
      // tell the technician and refetch so the list matches the server.
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        setNotice({
          tone: "error",
          message: toErrorMessage(
            error,
            "That request is no longer available."
          ),
        })
        handleRetry()
        return
      }

      setNotice({
        tone: "error",
        message: toErrorMessage(
          error,
          "We could not update this request. Please try again."
        ),
      })
    } finally {
      busyRef.current = false
      setBusyId(null)
    }
  }

  function handleAccept(request) {
    return handleDecision(
      request,
      acceptBooking,
      `${request.serviceTitle} was accepted.`
    )
  }

  function handleReject(request) {
    return handleDecision(
      request,
      rejectBooking,
      `${request.serviceTitle} was rejected.`
    )
  }

  // Start Work goes through the same API-backed path as Accept/Reject; the
  // list is updated from the booking the server returns.
  function handleStartWork(request) {
    return handleDecision(
      request,
      startBooking,
      `${request.serviceTitle} was started.`
    )
  }

  // Complete mirrors the other API-backed decisions, but the dialog stays
  // open until the server confirms so a failure can be shown in place. The
  // list is updated from the booking the server returns; a 404/409 means the
  // booking changed under us, so the dialog closes and the list refetches.
  async function handleConfirmComplete(request, finalAmount) {
    if (busyRef.current) return

    busyRef.current = true
    setBusyId(request.id)

    try {
      const updated = await completeBooking(request.id, finalAmount)
      setRequestList((current) =>
        current.map((item) =>
          item.id === request.id ? { ...item, ...(updated ?? {}) } : item
        )
      )
      setCompleteTarget(null)
      setNotice({
        tone: "success",
        message: `${request.serviceTitle} was completed.`,
      })
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        setNotice({
          tone: "error",
          message: toErrorMessage(
            error,
            "That request is no longer available."
          ),
        })
        setCompleteTarget(null)
        handleRetry()
        return
      }

      throw error
    } finally {
      busyRef.current = false
      setBusyId(null)
    }
  }

  const totalLabel = `${summary.total} Total Request${summary.total === 1 ? "" : "s"}`

  const pageHeader = (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold text-navy">Service Requests</h2>
        <p className="mt-1.5 text-sm text-ash">
          Review incoming booking requests, respond to them and track every
          job through completion.
        </p>
      </div>
      {status === "ready" ? (
        <div
          className="flex w-fit shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-navy shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
          aria-label={`${summary.total} total requests`}
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-teal/10 text-teal-hover">
            <Inbox className="size-4" aria-hidden="true" />
          </span>
          {totalLabel}
        </div>
      ) : null}
    </header>
  )

  if (status === "loading") {
    return (
      <div className="flex flex-col gap-6">
        {pageHeader}
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <Inbox className="mx-auto size-10 text-ash" aria-hidden="true" />
          <h3 className="mt-4 text-base font-semibold text-navy">
            Loading your requests
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Fetching the latest booking requests assigned to you.
          </p>
        </div>
      </div>
    )
  }

  if (status === "signed-out") {
    return (
      <div className="flex flex-col gap-6">
        {pageHeader}
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-navy">
            {SIGNED_OUT_COPY.title}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
            {SIGNED_OUT_COPY.message}
          </p>
          <Button
            type="button"
            render={<Link href="/sign-in" />}
            nativeButton={false}
            className="mt-5 bg-teal text-white hover:bg-teal-hover"
          >
            Sign In
          </Button>
        </div>
      </div>
    )
  }

  if (status === "forbidden") {
    return (
      <div className="flex flex-col gap-6">
        {pageHeader}
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <Lock className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-navy">
            {FORBIDDEN_COPY.title}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
            {FORBIDDEN_COPY.message}
          </p>
          <Button
            type="button"
            render={<Link href="/dashboard" />}
            nativeButton={false}
            variant="outline"
            className="mt-5 border-line bg-white text-navy hover:bg-surface"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="flex flex-col gap-6">
        {pageHeader}
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-navy">
            We couldn&apos;t load your requests
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
            {toErrorMessage(
              loadError,
              "Something went wrong while fetching your requests. Please try again."
            )}
          </p>
          <Button
            type="button"
            onClick={handleRetry}
            className="mt-5 bg-teal text-white hover:bg-teal-hover"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {pageHeader}

      {notice ? (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={
            notice.tone === "error"
              ? "flex items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              : "flex items-start justify-between gap-3 rounded-xl border border-teal/30 bg-teal-light px-4 py-3 text-sm text-teal-hover"
          }
        >
          <p className="flex items-center gap-2">
            {notice.tone === "error" ? (
              <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            )}
            {notice.message}
          </p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 transition-colors hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <StatsCards
        stats={summary}
        cards={summaryCards}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        ariaLabel="Request status summary"
      />

      <ServiceRequestsFilters
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {requestList.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <Inbox className="mx-auto size-10 text-ash" aria-hidden="true" />
          <h3 className="mt-4 text-base font-semibold text-navy">
            No service requests yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            When customers book one of your listed services, their requests
            will appear here.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <SearchX className="mx-auto size-10 text-ash" aria-hidden="true" />
          <h3 className="mt-4 text-base font-semibold text-navy">
            No requests match your filters
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Try a different search term, status or date, or clear the filters
            to see all your requests.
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
        <ServiceRequestsList
          requests={results}
          busyId={busyId}
          onViewDetails={setDetailsRequest}
          onAccept={handleAccept}
          onReject={handleReject}
          onStartWork={handleStartWork}
          onComplete={setCompleteTarget}
        />
      )}

      <RequestDetailsDialog
        request={detailsRequest}
        onClose={() => setDetailsRequest(null)}
      />
      <CompleteRequestDialog
        key={completeTarget?.id ?? "no-request"}
        request={completeTarget}
        onConfirm={handleConfirmComplete}
        onClose={() => setCompleteTarget(null)}
      />
    </div>
  )
}
