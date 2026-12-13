"use client"

import { Search, X } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { REQUEST_STATUS_FILTERS } from "@/lib/service-requests"

const inputBaseClass =
  "h-11 rounded-lg border border-line bg-surface text-sm text-navy transition-colors outline-none placeholder:text-ash focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40"

function StatusPill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-teal/40",
        active
          ? "border-teal bg-teal text-white"
          : "border-line bg-white text-ash hover:border-teal hover:text-teal"
      )}
    >
      {children}
    </button>
  )
}

export default function ServiceRequestsFilters({
  filters,
  onChange,
  onClear,
}) {
  const hasActiveFilters =
    filters.q !== "" || filters.status !== "all" || filters.date !== ""

  return (
    <section
      className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Search and filters"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="service-requests-search"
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
              id="service-requests-search"
              type="search"
              value={filters.q}
              onChange={(event) => onChange({ q: event.target.value })}
              placeholder="Search by service title or customer name..."
              aria-label="Search requests by service title or customer name"
              className={cn(inputBaseClass, "w-full pl-10 pr-4 md:text-sm")}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="service-requests-date"
            className="block text-xs font-semibold uppercase tracking-widest text-ash"
          >
            Preferred Date
          </label>
          <div className="relative mt-2.5">
            <input
              id="service-requests-date"
              type="date"
              value={filters.date}
              onChange={(event) => onChange({ date: event.target.value })}
              aria-label="Filter requests by preferred date"
              className={cn(
                inputBaseClass,
                "w-full px-3 lg:w-48 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
              )}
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

      <div className="mt-5 border-t border-line pt-4">
        <span className="block text-xs font-semibold uppercase tracking-widest text-ash">
          Status
        </span>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {REQUEST_STATUS_FILTERS.map((option) => (
            <StatusPill
              key={option.value}
              active={filters.status === option.value}
              onClick={() => onChange({ status: option.value })}
            >
              {option.label}
            </StatusPill>
          ))}
        </div>
      </div>
    </section>
  )
}
