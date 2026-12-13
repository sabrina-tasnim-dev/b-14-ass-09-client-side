"use client"

import { useMemo, useState } from "react"
import { BadgeCheck, CheckCircle2, Clock, Inbox, SearchX, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import ServiceRequestsFilters from "@/components/dashboard/technician/ServiceRequestsFilters"
import ServiceRequestsList from "@/components/dashboard/technician/ServiceRequestsList"
import RequestDetailsDialog from "@/components/dashboard/technician/RequestDetailsDialog"
import CompleteRequestDialog from "@/components/dashboard/technician/CompleteRequestDialog"
import {
  filterServiceRequests,
  getServiceRequestSummary,
} from "@/lib/service-requests"

const EMPTY_FILTERS = {
  q: "",
  status: "all",
  date: "",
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

export default function ServiceRequestsPage({ requests }) {
  const [requestList, setRequestList] = useState(requests)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [detailsRequest, setDetailsRequest] = useState(null)
  const [completeTarget, setCompleteTarget] = useState(null)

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

  function updateStatus(request, status, patch = {}) {
    setRequestList((current) =>
      current.map((item) =>
        item.id === request.id ? { ...item, status, ...patch } : item
      )
    )
  }

  function handleAccept(request) {
    updateStatus(request, "accepted")
  }

  function handleReject(request) {
    updateStatus(request, "rejected")
  }

  function handleStartWork(request) {
    updateStatus(request, "in-progress")
  }

  function handleConfirmComplete(request, finalAmount) {
    updateStatus(request, "completed", { finalAmount })
    setCompleteTarget(null)
  }

  const totalLabel = `${summary.total} Total Request${summary.total === 1 ? "" : "s"}`

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold text-navy">Service Requests</h2>
          <p className="mt-1.5 text-sm text-ash">
            Review incoming booking requests, respond to them and track every
            job through completion.
          </p>
        </div>
        <div
          className="flex w-fit shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-navy shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
          aria-label={`${summary.total} total requests`}
        >
          <span className="flex size-7 items-center justify-center rounded-full bg-teal/10 text-teal-hover">
            <Inbox className="size-4" aria-hidden="true" />
          </span>
          {totalLabel}
        </div>
      </header>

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
