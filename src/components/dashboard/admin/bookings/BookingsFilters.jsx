"use client"

import { ChevronDown, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BOOKING_STATUS_FILTERS } from "@/lib/customer-dashboard"
import { PAYMENT_FILTERS } from "@/lib/admin-bookings"

export default function BookingsFilters({ filters, onChange, onClear }) {
  const hasActiveFilters =
    filters.q !== "" || filters.status !== "all" || filters.payment !== "all"

  return (
    <section
      className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Search and filters"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="admin-bookings-search"
            className="block text-xs font-semibold uppercase tracking-widest text-ash"
          >
            Search
          </label>
          <div className="relative mt-2.5">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ash"
              aria-hidden="true"
            />
            <Input
              id="admin-bookings-search"
              type="search"
              value={filters.q}
              onChange={(event) => onChange({ q: event.target.value })}
              placeholder="Search by service, customer or technician..."
              aria-label="Search bookings by service, customer or technician"
              className="h-11 w-full rounded-lg border-line bg-surface pl-10 pr-4 text-sm text-navy focus-visible:border-teal focus-visible:ring-teal/40 md:text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-bookings-status"
            className="block text-xs font-semibold uppercase tracking-widest text-ash"
          >
            Status
          </label>
          <div className="relative mt-2.5">
            <select
              id="admin-bookings-status"
              value={filters.status}
              onChange={(event) => onChange({ status: event.target.value })}
              className="w-full appearance-none rounded-lg border border-line bg-white py-2.5 pl-3 pr-9 text-sm text-navy transition-colors outline-none focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40 lg:w-44"
            >
              {BOOKING_STATUS_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ash"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-bookings-payment"
            className="block text-xs font-semibold uppercase tracking-widest text-ash"
          >
            Payment
          </label>
          <div className="relative mt-2.5">
            <select
              id="admin-bookings-payment"
              value={filters.payment}
              onChange={(event) => onChange({ payment: event.target.value })}
              className="w-full appearance-none rounded-lg border border-line bg-white py-2.5 pl-3 pr-9 text-sm text-navy transition-colors outline-none focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40 lg:w-40"
            >
              {PAYMENT_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ash"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="lg:ml-auto">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={!hasActiveFilters}
            className="h-9 text-ash hover:text-navy disabled:opacity-40"
          >
            <X aria-hidden="true" />
            Clear Filters
          </Button>
        </div>
      </div>
    </section>
  )
}
