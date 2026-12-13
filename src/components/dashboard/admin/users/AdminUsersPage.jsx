"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { SearchX, ShieldCheck, UserRound, Users, Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import UsersFilters from "@/components/dashboard/admin/users/UsersFilters"
import UsersList from "@/components/dashboard/admin/users/UsersList"
import ChangeRoleDialog from "@/components/dashboard/admin/users/ChangeRoleDialog"
import { filterUsers, getUserStats } from "@/lib/admin-dashboard"

const EMPTY_FILTERS = {
  q: "",
  role: "all",
}

const userStatCards = [
  {
    key: "total",
    label: "Total Users",
    icon: Users,
    iconClass: "bg-navy/10 text-navy",
    description: "All registered FixMate accounts",
  },
  {
    key: "customers",
    label: "Customers",
    icon: UserRound,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Accounts that book services",
  },
  {
    key: "technicians",
    label: "Technicians",
    icon: Wrench,
    iconClass: "bg-orange/10 text-orange",
    description: "Accounts that offer services",
  },
  {
    key: "admins",
    label: "Admins",
    icon: ShieldCheck,
    iconClass: "bg-emerald-100 text-emerald-700",
    description: "Platform administrators",
  },
]

const HIGHLIGHT_MS = 2500

export default function AdminUsersPage({ users, currentUser }) {
  const [userList, setUserList] = useState(users)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [roleChange, setRoleChange] = useState(null)
  const [highlightId, setHighlightId] = useState(null)
  const highlightTimerRef = useRef(null)

  useEffect(() => () => clearTimeout(highlightTimerRef.current), [])

  const stats = getUserStats(userList)
  const results = useMemo(
    () => filterUsers(userList, filters),
    [userList, filters]
  )

  function handleFilterChange(patch) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function handleClearFilters() {
    setFilters(EMPTY_FILTERS)
  }

  function handleRoleSelect(user, nextRole) {
    setRoleChange({ user, nextRole })
  }

  // Frontend-only demo: the badge updates in place so the change is visible
  // without any persistence. TODO: wire to the real API later.
  function handleConfirmRoleChange() {
    if (!roleChange) return

    const { user, nextRole } = roleChange
    setUserList((current) =>
      current.map((item) =>
        item.id === user.id ? { ...item, role: nextRole } : item
      )
    )
    setRoleChange(null)
    setHighlightId(user.id)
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
          <h2 className="text-2xl font-semibold text-navy">Manage Users</h2>
          <p className="mt-1.5 text-sm text-ash">
            Search platform accounts, review contact details and keep user
            roles up to date.
          </p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-navy shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <Users className="size-4 text-teal" aria-hidden="true" />
          {stats.total} registered {stats.total === 1 ? "user" : "users"}
        </span>
      </header>

      <StatsCards
        stats={stats}
        cards={userStatCards}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        ariaLabel="User statistics"
      />

      <UsersFilters
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {userList.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <Users className="mx-auto size-10 text-ash" aria-hidden="true" />
          <h3 className="mt-4 text-base font-semibold text-navy">
            No users yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Registered customers, technicians and admins will appear here once
            they join FixMate.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <SearchX
            className="mx-auto size-10 text-ash"
            aria-hidden="true"
          />
          <h3 className="mt-4 text-base font-semibold text-navy">
            No users match your filters
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Try a different search term or role, or clear the filters to see
            everyone.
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
        <UsersList
          users={results}
          currentUserId={currentUser.id}
          highlightId={highlightId}
          onRoleSelect={handleRoleSelect}
        />
      )}

      <ChangeRoleDialog
        change={roleChange}
        onCancel={() => setRoleChange(null)}
        onConfirm={handleConfirmRoleChange}
      />
    </div>
  )
}
