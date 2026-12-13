"use client"

import { ChevronDown, Lock, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { USER_ROLE_FILTERS } from "@/lib/admin-dashboard"

export default function UsersFilters({ filters, onChange, onClear }) {
  const hasActiveFilters = filters.q !== "" || filters.role !== "all"

  return (
    <section
      className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Search and filters"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="admin-users-search"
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
              id="admin-users-search"
              type="search"
              value={filters.q}
              onChange={(event) => onChange({ q: event.target.value })}
              placeholder="Search by name or email..."
              aria-label="Search users by name or email"
              className="h-11 w-full rounded-lg border-line bg-surface pl-10 pr-4 text-sm text-navy focus-visible:border-teal focus-visible:ring-teal/40 md:text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="admin-users-role"
            className="block text-xs font-semibold uppercase tracking-widest text-ash"
          >
            Role
          </label>
          <div className="relative mt-2.5">
            <select
              id="admin-users-role"
              value={filters.role}
              onChange={(event) => onChange({ role: event.target.value })}
              className="w-full appearance-none rounded-lg border border-line bg-white py-2.5 pl-3 pr-9 text-sm text-navy transition-colors outline-none focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40 lg:w-44"
            >
              {USER_ROLE_FILTERS.map((option) => (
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

      <p className="mt-4 flex items-start gap-2 border-t border-line pt-4 text-xs text-ash">
        <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        Admins cannot change their own role.
      </p>
    </section>
  )
}
