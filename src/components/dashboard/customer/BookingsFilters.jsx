"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown, Search, X } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  BOOKING_SORT_OPTIONS,
  BOOKING_STATUS_FILTERS,
} from "@/lib/customer-dashboard"

const DEBOUNCE_MS = 300

function DebouncedSearch({ value, onSearch }) {
  const [text, setText] = useState(value)
  const timerRef = useRef(null)
  const pushedRef = useRef(value)

  useEffect(() => {
    if (value !== pushedRef.current) {
      clearTimeout(timerRef.current)
      pushedRef.current = value
      setText(value)
    }
  }, [value])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  function handleChange(event) {
    const next = event.target.value
    setText(next)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      pushedRef.current = next
      onSearch(next)
    }, DEBOUNCE_MS)
  }

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ash"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={text}
        onChange={handleChange}
        placeholder="Search by service or technician..."
        aria-label="Search bookings by service or technician"
        className="h-11 w-full rounded-lg border-line bg-surface pl-10 pr-4 text-sm text-navy focus-visible:border-teal focus-visible:ring-teal/40 md:text-sm"
      />
    </div>
  )
}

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

export default function BookingsFilters({
  filters,
  resetKey,
  onSearch,
  onFilterChange,
  onClear,
}) {
  const hasActiveFilters =
    filters.status !== "all" || filters.q !== "" || filters.sort !== "newest"

  return (
    <section
      className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Search and filters"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="bookings-search"
            className="block text-xs font-semibold uppercase tracking-widest text-ash"
          >
            Search
          </label>
          <div className="mt-2.5">
            <DebouncedSearch
              key={resetKey}
              value={filters.q}
              onSearch={onSearch}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="bookings-sort"
            className="block text-xs font-semibold uppercase tracking-widest text-ash"
          >
            Sort By
          </label>
          <div className="relative mt-2.5">
            <select
              id="bookings-sort"
              value={filters.sort}
              onChange={(event) => onFilterChange({ sort: event.target.value })}
              className="w-full appearance-none rounded-lg border border-line bg-white py-2.5 pl-3 pr-9 text-sm text-navy transition-colors outline-none focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40 lg:w-44"
            >
              {BOOKING_SORT_OPTIONS.map((option) => (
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

      <div className="mt-5 border-t border-line pt-4">
        <span className="block text-xs font-semibold uppercase tracking-widest text-ash">
          Status
        </span>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {BOOKING_STATUS_FILTERS.map((option) => (
            <StatusPill
              key={option.value}
              active={filters.status === option.value}
              onClick={() => onFilterChange({ status: option.value })}
            >
              {option.label}
            </StatusPill>
          ))}
        </div>
      </div>
    </section>
  )
}
