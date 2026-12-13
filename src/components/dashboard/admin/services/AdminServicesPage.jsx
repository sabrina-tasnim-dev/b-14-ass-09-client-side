"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  SearchX,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import ServicesFilters from "@/components/dashboard/admin/services/ServicesFilters"
import ServicesList from "@/components/dashboard/admin/services/ServicesList"
import ReviewServiceDialog from "@/components/dashboard/admin/services/ReviewServiceDialog"
import AdminServiceDetailsDialog from "@/components/dashboard/admin/services/AdminServiceDetailsDialog"
import {
  filterAdminServices,
  getServiceStats,
} from "@/lib/admin-services"

const EMPTY_FILTERS = {
  q: "",
  approval: "all",
  category: "all",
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

export default function AdminServicesPage({ services }) {
  const [serviceList, setServiceList] = useState(services)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [review, setReview] = useState(null)
  const [details, setDetails] = useState(null)
  const [highlightId, setHighlightId] = useState(null)
  const highlightTimerRef = useRef(null)

  useEffect(() => () => clearTimeout(highlightTimerRef.current), [])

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

  function handleApprove(service) {
    setReview({ service, action: "approve" })
  }

  function handleReject(service) {
    setReview({ service, action: "reject" })
  }

  // Frontend-only demo: the status badge updates in place so the decision is
  // visible without any persistence. TODO: wire to the real API later.
  function handleConfirmReview() {
    if (!review) return

    const { service, action } = review
    const nextStatus = action === "approve" ? "approved" : "rejected"

    setServiceList((current) =>
      current.map((item) =>
        item.id === service.id
          ? {
              ...item,
              approvalStatus: nextStatus,
              isAvailable:
                action === "approve" ? item.isAvailable : false,
            }
          : item
      )
    )
    setReview(null)
    setDetails(null)
    setHighlightId(service.id)
    clearTimeout(highlightTimerRef.current)
    highlightTimerRef.current = setTimeout(
      () => setHighlightId(null),
      HIGHLIGHT_MS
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
        onCancel={() => setReview(null)}
        onConfirm={handleConfirmReview}
      />

      <AdminServiceDetailsDialog
        service={details}
        onClose={() => setDetails(null)}
      />
    </div>
  )
}
