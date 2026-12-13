"use client"

import { ChevronDown, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  SERVICE_APPROVAL_FILTERS,
  getServiceCategoryOptions,
} from "@/lib/admin-services"

export default function ServicesFilters({
  services,
  filters,
  onChange,
  onClear,
}) {
  const categoryOptions = getServiceCategoryOptions(services)
  const hasActiveFilters =
    filters.q !== "" || filters.approval !== "all" || filters.category !== "all"

  return (
    <section
      className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Search and filters"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="admin-services-search"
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
              id="admin-services-search"
              type="search"
              value={filters.q}
              onChange={(event) => onChange({ q: event.target.value })}
              placeholder="Search by service title or technician..."
              aria-label="Search services by title or technician name"
              className="h-11 w-full rounded-lg border-line bg-surface pl-10 pr-4 text-sm text-navy focus-visible:border-teal focus-visible:ring-teal/40 md:text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-services-approval"
            className="block text-xs font-semibold uppercase tracking-widest text-ash"
          >
            Status
          </label>
          <div className="relative mt-2.5">
            <select
              id="admin-services-approval"
              value={filters.approval}
              onChange={(event) => onChange({ approval: event.target.value })}
              className="w-full appearance-none rounded-lg border border-line bg-white py-2.5 pl-3 pr-9 text-sm text-navy transition-colors outline-none focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40 lg:w-40"
            >
              {SERVICE_APPROVAL_FILTERS.map((option) => (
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
            htmlFor="admin-services-category"
            className="block text-xs font-semibold uppercase tracking-widest text-ash"
          >
            Category
          </label>
          <div className="relative mt-2.5">
            <select
              id="admin-services-category"
              value={filters.category}
              onChange={(event) => onChange({ category: event.target.value })}
              className="w-full appearance-none rounded-lg border border-line bg-white py-2.5 pl-3 pr-9 text-sm text-navy transition-colors outline-none focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40 lg:w-48"
            >
              <option value="all">All Categories</option>
              {categoryOptions.map((option) => (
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
