"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Lock,
  SearchX,
  X,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import ServicesFilters from "@/components/dashboard/admin/services/ServicesFilters"
import ServicesList from "@/components/dashboard/admin/services/ServicesList"
import ReviewServiceDialog from "@/components/dashboard/admin/services/ReviewServiceDialog"
import AdminServiceDetailsDialog from "@/components/dashboard/admin/services/AdminServiceDetailsDialog"
import { useAuth } from "@/hooks/useAuth"
import { ApiError } from "@/lib/api"
import {
  fetchAdminServices,
  filterAdminServices,
  getServiceStats,
  isAuthError,
  isForbiddenError,
  reviewService,
  toErrorMessage,
} from "@/lib/admin-services"

const EMPTY_FILTERS = {
  q: "",
  approval: "all",
  category: "all",
}

const SIGNED_OUT_COPY = {
  title: "Please sign in to review services",
  message: "Your session has expired. Sign in again to access this page.",
}

const FORBIDDEN_COPY = {
  title: "Administrator access required",
  message:
    "Service submissions can only be reviewed from a FixMate administrator account.",
}

const serviceStatCards = [
  {
    key: "total",
    label: "Total Services",
    icon: ClipboardList,
    iconClass: "bg-navy/10 text-navy",
    description: "All technician service listings",
  },
  {
    key: "pending",
    label: "Pending Approval",
    icon: Clock,
    iconClass: "bg-orange/10 text-orange",
    description: "Submissions awaiting a decision",
  },
  {
    key: "approved",
    label: "Approved",
    icon: CheckCircle2,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Listings approved for customers",
  },
  {
    key: "rejected",
    label: "Rejected",
    icon: XCircle,
    iconClass: "bg-danger/10 text-danger",
    description: "Listings declined by admins",
  },
]

const HIGHLIGHT_MS = 2500

const PAGE_HEADER = (
  <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div className="min-w-0">
      <h2 className="text-2xl font-semibold text-navy">Manage Services</h2>
      <p className="mt-1.5 text-sm text-ash">
        Review technician service listings, check submission details and
        approve or reject requests before they reach customers.
      </p>
    </div>
  </header>
)

function ServicesSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="h-14 w-56 animate-pulse rounded-lg bg-line" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {serviceStatCards.map((card) => (
          <span
            key={card.key}
            className="h-28 animate-pulse rounded-xl border border-line bg-white"
          />
        ))}
      </div>
      <span className="h-36 animate-pulse rounded-xl border border-line bg-white" />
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

export default function AdminServicesPage() {
  const auth = useAuth()
  const [serviceList, setServiceList] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [loadedKey, setLoadedKey] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [review, setReview] = useState(null)
  const [reviewState, setReviewState] = useState({ pending: false, error: "" })
  const [details, setDetails] = useState(null)
  const [notice, setNotice] = useState(null)
  const [highlightId, setHighlightId] = useState(null)
  const highlightTimerRef = useRef(null)
  // Mirrors reviewState.pending synchronously so a double click cannot fire
  // two decisions before React re-renders with the disabled button.
  const reviewBusyRef = useRef(false)

  useEffect(() => () => clearTimeout(highlightTimerRef.current), [])

  const isAdmin =
    auth.status === "authenticated" && auth.user?.role === "admin"
  // Identifies whose list is currently loaded, so switching accounts never
  // shows the previous session's services.
  const sessionKey =
    auth.status === "authenticated"
      ? `${auth.user?.email ?? ""}:${auth.user?.role ?? ""}`
      : ""

  // The queue can only be fetched once the session is known: the API
  // attaches the JWT itself, so a request fired too early would fail as
  // unauthenticated. All setState happens inside the async callbacks.
  useEffect(() => {
    if (!isAdmin) return undefined

    let active = true

    fetchAdminServices()
      .then((list) => {
        if (!active) return
        setServiceList(list)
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

  const stats = getServiceStats(serviceList)
  const results = useMemo(
    () => filterAdminServices(serviceList, filters),
    [serviceList, filters]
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

  function handleApprove(service) {
    setReviewState({ pending: false, error: "" })
    setReview({ service, action: "approve" })
  }

  function handleReject(service) {
    setReviewState({ pending: false, error: "" })
    setReview({ service, action: "reject" })
  }

  function handleCancelReview() {
    if (reviewBusyRef.current) return
    setReviewState({ pending: false, error: "" })
    setReview(null)
  }

  async function handleConfirmReview() {
    if (!review || reviewBusyRef.current) return

    const { service, action } = review
    reviewBusyRef.current = true
    setReviewState({ pending: true, error: "" })

    try {
      const updated = await reviewService(service.id, action)
      setServiceList((current) =>
        current.map((item) =>
          item.id === service.id ? (updated ?? item) : item
        )
      )
      setReviewState({ pending: false, error: "" })
      setReview(null)
      setDetails(null)
      setNotice({
        tone: "success",
        message:
          action === "approve"
            ? `"${service.title}" was approved.`
            : `"${service.title}" was rejected.`,
      })
      setHighlightId(service.id)
      clearTimeout(highlightTimerRef.current)
      highlightTimerRef.current = setTimeout(
        () => setHighlightId(null),
        HIGHLIGHT_MS
      )
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        // The listing is gone, so drop the row instead of refetching the
        // whole queue (which would flash the loading skeleton).
        setReviewState({ pending: false, error: "" })
        setReview(null)
        setDetails(null)
        setServiceList((current) => current.filter((item) => item.id !== service.id))
        setNotice({
          tone: "error",
          message: "That service no longer exists.",
        })
        return
      }

      setReviewState({
        pending: false,
        error: toErrorMessage(
          error,
          "We could not save this decision. Please try again."
        ),
      })
    } finally {
      reviewBusyRef.current = false
    }
  }

  if (status === "loading") {
    return <ServicesSkeleton />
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
          title="We couldn&apos;t load your services"
          message={toErrorMessage(
            loadError,
            "Something went wrong while fetching the service list. Please try again."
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
          <h2 className="text-2xl font-semibold text-navy">Manage Services</h2>
          <p className="mt-1.5 text-sm text-ash">
            Review technician service listings, check submission details and
            approve or reject requests before they reach customers.
          </p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-navy shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <ClipboardList className="size-4 text-teal" aria-hidden="true" />
          {stats.total} total {stats.total === 1 ? "service" : "services"}
        </span>
      </header>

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
        stats={stats}
        cards={serviceStatCards}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        ariaLabel="Service statistics"
      />

      <ServicesFilters
        services={serviceList}
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {serviceList.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <ClipboardList
            className="mx-auto size-10 text-ash"
            aria-hidden="true"
          />
          <h3 className="mt-4 text-base font-semibold text-navy">
            No services yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Service listings submitted by technicians will appear here for
            review.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <SearchX
            className="mx-auto size-10 text-ash"
            aria-hidden="true"
          />
          <h3 className="mt-4 text-base font-semibold text-navy">
            No services match your filters
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Try a different search term, status or category, or clear the
            filters to see every listing.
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
        <ServicesList
          services={results}
          highlightId={highlightId}
          onView={setDetails}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}

      <ReviewServiceDialog
        review={review}
        isSubmitting={reviewState.pending}
        error={reviewState.error}
        onCancel={handleCancelReview}
        onConfirm={handleConfirmReview}
      />

      <AdminServiceDetailsDialog
        service={details}
        onClose={() => setDetails(null)}
      />
    </div>
  )
}
