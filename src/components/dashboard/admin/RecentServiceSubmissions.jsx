"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { AlertTriangle, ClipboardList, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import ApprovalStatusBadge from "@/components/dashboard/technician/ApprovalStatusBadge"
import { formatCurrency, formatDate } from "@/lib/customer-dashboard"
import { getRecentServiceSubmissions } from "@/lib/admin-dashboard"
import {
  fetchAdminServices,
  isAuthError,
  isForbiddenError,
  toErrorMessage,
} from "@/lib/admin-services"

const RECENT_LIMIT = 5

function ServiceTable({ services }) {
  return (
    <div className="hidden md:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[30%] py-3 pl-5 pr-3">Service</th>
            <th className="w-[17%] px-3 py-3">Technician</th>
            <th className="w-[15%] px-3 py-3">Category</th>
            <th className="w-[12%] px-3 py-3">Base Price</th>
            <th className="w-[14%] px-3 py-3">Submitted</th>
            <th className="w-[12%] py-3 pl-3 pr-5">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {services.map((service) => (
            <tr key={service.id} className="hover:bg-surface">
              <td className="py-3.5 pl-5 pr-3 align-top">
                <div className="flex items-start gap-3">
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-line">
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </span>
                  <p className="font-medium leading-snug break-words text-navy">
                    {service.title}
                  </p>
                </div>
              </td>
              <td className="px-3 py-3.5 align-top break-words text-ash">
                {service.technicianName}
              </td>
              <td className="px-3 py-3.5 align-top capitalize break-words text-ash">
                {service.category.replace("-", " ")}
              </td>
              <td className="px-3 py-3.5 align-top font-medium whitespace-nowrap text-navy">
                {formatCurrency(service.basePrice)}
              </td>
              <td className="px-3 py-3.5 align-top whitespace-nowrap text-ash">
                {formatDate(service.createdAt)}
              </td>
              <td className="py-3.5 pl-3 pr-5 align-top">
                <ApprovalStatusBadge approvalStatus={service.approvalStatus} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ServiceCardList({ services }) {
  return (
    <ul className="flex flex-col gap-3 p-5 pt-4 md:hidden">
      {services.map((service) => (
        <li
          key={service.id}
          className="rounded-xl border border-line bg-white p-4"
        >
          <div className="flex items-start gap-3">
            <span className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-line">
              <Image
                src={service.image}
                alt={service.title}
                fill
                sizes="44px"
                className="object-cover"
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium leading-snug break-words text-navy">
                {service.title}
              </p>
              <p className="mt-0.5 truncate text-xs text-ash">
                {service.technicianName}
              </p>
            </div>
            <ApprovalStatusBadge approvalStatus={service.approvalStatus} />
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-ash">
            <div>
              <dt className="font-medium">Category</dt>
              <dd className="mt-0.5 capitalize break-words">
                {service.category.replace("-", " ")}
              </dd>
            </div>
            <div>
              <dt className="font-medium">Base Price</dt>
              <dd className="mt-0.5 font-semibold text-navy">
                {formatCurrency(service.basePrice)}
              </dd>
            </div>
            <div>
              <dt className="font-medium">Submitted</dt>
              <dd className="mt-0.5">{formatDate(service.createdAt)}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  )
}

function SubmissionsSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-5" aria-busy="true">
      {[0, 1, 2].map((row) => (
        <span
          key={row}
          className="h-16 animate-pulse rounded-lg bg-surface"
        />
      ))}
    </div>
  )
}

function SubmissionsError({ error, onRetry }) {
  const signedOut = isAuthError(error)
  const forbidden = isForbiddenError(error)

  return (
    <div className="px-6 py-10 text-center" role="alert">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-navy">
        {signedOut
          ? "Please sign in to view service submissions"
          : forbidden
            ? "Administrator access required"
            : "We couldn't load the service submissions"}
      </h3>
      <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-ash">
        {signedOut
          ? "Your session has expired. Sign in again to see the review queue."
          : forbidden
            ? "This section is only available to FixMate administrators."
            : toErrorMessage(
                error,
                "Something went wrong while fetching the latest submissions. Please try again."
              )}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <Button
          type="button"
          onClick={onRetry}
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

function EmptySubmissions() {
  return (
    <div className="px-6 py-10 text-center">
      <ClipboardList className="mx-auto size-10 text-ash" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-semibold text-navy">
        No services awaiting review
      </h3>
      <p className="mx-auto mt-1 max-w-xs text-xs text-ash">
        New service submissions from technicians will appear here for approval.
      </p>
    </div>
  )
}

// Latest service submissions for the admin overview, loaded from
// GET /api/admin/services. The section renders its own skeleton, error with
// retry and empty state so a slow or failing request never blanks the
// dashboard.
export default function RecentServiceSubmissions() {
  const [services, setServices] = useState([])
  const [status, setStatus] = useState("loading")
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    fetchAdminServices()
      .then((list) => {
        if (!active) return
        setServices(getRecentServiceSubmissions(list, RECENT_LIMIT))
        setError(null)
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

  return (
    <section
      className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Recent service submissions"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-navy">
            Recent Service Submissions
          </h2>
          <p className="mt-0.5 text-xs text-ash">
            Latest listings submitted for admin review
          </p>
        </div>
        <Link
          href="/dashboard/admin/services"
          className="shrink-0 text-sm font-medium text-teal-hover underline-offset-4 transition-colors hover:text-teal hover:underline outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-teal/50"
        >
          Review Services
        </Link>
      </div>

      {status === "loading" ? (
        <SubmissionsSkeleton />
      ) : status === "error" ? (
        <SubmissionsError error={error} onRetry={handleRetry} />
      ) : services.length === 0 ? (
        <EmptySubmissions />
      ) : (
        <>
          <ServiceTable services={services} />
          <ServiceCardList services={services} />
        </>
      )}
    </section>
  )
}
