"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  BadgeCheck,
  Inbox,
  Layers,
  Loader2,
  Lock,
  Plus,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import RecentServiceRequests from "@/components/dashboard/technician/RecentServiceRequests"
import MyServicesOverview from "@/components/dashboard/technician/MyServicesOverview"
import { useAuth } from "@/hooks/useAuth"
import {
  getTechnicianRequests,
  isAuthError,
  isForbiddenError,
  toErrorMessage,
} from "@/lib/bookings"
import { getMyServices } from "@/lib/my-services"
import {
  getRecentRequests,
  getTechnicianStats,
} from "@/lib/technician-dashboard"

const RECENT_SERVICES_LIMIT = 4
const RECENT_REQUESTS_LIMIT = 5

const SIGNED_OUT_COPY = {
  title: "Please sign in to view your overview",
  message:
    "Your session has expired. Sign in again to see your services and incoming requests.",
}

const FORBIDDEN_COPY = {
  title: "Technician account required",
  message:
    "The technician overview can only be viewed from a technician account. Switch to your technician profile to continue.",
}

const statCards = [
  {
    key: "totalServices",
    label: "Total Services",
    icon: Layers,
    iconClass: "bg-navy/10 text-navy",
    description: "Services listed under your profile",
  },
  {
    key: "approvedServices",
    label: "Approved Services",
    icon: BadgeCheck,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Live and visible to customers",
  },
  {
    key: "pendingRequests",
    label: "Pending Requests",
    icon: Inbox,
    iconClass: "bg-orange/10 text-orange",
    description: "Requests waiting for your response",
  },
]

export default function TechnicianOverviewPage() {
  const auth = useAuth()
  const [serviceList, setServiceList] = useState([])
  const [requestList, setRequestList] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [loadedKey, setLoadedKey] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  const isTechnician =
    auth.status === "authenticated" && auth.user?.role === "technician"
  // Identifies whose overview is currently loaded, so switching accounts never
  // shows the previous technician's services and requests.
  const sessionKey =
    auth.status === "authenticated"
      ? `${auth.user?.email ?? ""}:${auth.user?.role ?? ""}`
      : ""

  // Both lists can only be fetched once the session is known: the API attaches
  // the JWT itself, so a request fired too early would fail as
  // unauthenticated. All setState happens inside the async callbacks.
  useEffect(() => {
    if (!isTechnician) return undefined

    let active = true

    Promise.all([getMyServices(), getTechnicianRequests()])
      .then(([services, requests]) => {
        if (!active) return
        setServiceList(services)
        setRequestList(requests)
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

  function handleRetry() {
    setLoadError(null)
    setLoadedKey("")
    setReloadKey((key) => key + 1)
  }

  const user = auth.user

  const pageHeader = user ? (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold text-navy">
          Welcome back, {user.name}!
        </h2>
        <p className="mt-1.5 text-sm text-ash">
          Manage your services, respond to incoming repair requests and keep
          your listings up to date.
        </p>
      </div>
      <Button
        type="button"
        render={<Link href="/dashboard/technician/add-service" />}
        nativeButton={false}
        className="h-10 w-fit shrink-0 bg-teal px-4 text-white hover:bg-teal-hover"
      >
        <Plus aria-hidden="true" />
        Add New Service
      </Button>
    </header>
  ) : null

  if (status === "loading") {
    return (
      <div className="flex flex-col gap-6">
        {pageHeader}
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <Loader2
            className="mx-auto size-10 animate-spin text-ash"
            aria-hidden="true"
          />
          <h3 className="mt-4 text-base font-semibold text-navy">
            Loading your dashboard
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Fetching your services and incoming repair requests.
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
            We couldn&apos;t load your overview
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
            {toErrorMessage(
              loadError,
              "Something went wrong while fetching your services and requests. Please try again."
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

  // Everything below is derived from the records the API returned for the
  // signed-in technician: no fixture data reaches this component.
  const stats = getTechnicianStats(serviceList, requestList)
  const recentRequests = getRecentRequests(requestList, RECENT_REQUESTS_LIMIT)
  const recentServices = serviceList.slice(0, RECENT_SERVICES_LIMIT)

  return (
    <div className="flex flex-col gap-6">
      {pageHeader}

      <StatsCards
        stats={stats}
        cards={statCards}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        ariaLabel="Service statistics"
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentServiceRequests requests={recentRequests} />
        </div>
        <div className="min-w-0">
          <MyServicesOverview services={recentServices} />
        </div>
      </div>
    </div>
  )
}
