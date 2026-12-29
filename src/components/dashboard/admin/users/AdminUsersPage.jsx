"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  SearchX,
  ShieldCheck,
  UserRound,
  Users,
  Wrench,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import UsersFilters from "@/components/dashboard/admin/users/UsersFilters"
import UsersList from "@/components/dashboard/admin/users/UsersList"
import ChangeRoleDialog from "@/components/dashboard/admin/users/ChangeRoleDialog"
import { useAuth } from "@/hooks/useAuth"
import { ApiError } from "@/lib/api"
import { filterUsers, getUserStats, roleMeta } from "@/lib/admin-dashboard"
import {
  fetchAdminUsers,
  isAuthError,
  isForbiddenError,
  toErrorMessage,
  updateUserRole,
} from "@/lib/admin-users"

const EMPTY_FILTERS = {
  q: "",
  role: "all",
}

const SIGNED_OUT_COPY = {
  title: "Please sign in to manage users",
  message: "Your session has expired. Sign in again to access this page.",
}

const FORBIDDEN_COPY = {
  title: "Administrator access required",
  message:
    "User accounts can only be managed from a FixMate administrator account.",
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

const PAGE_HEADER = (
  <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div className="min-w-0">
      <h2 className="text-2xl font-semibold text-navy">Manage Users</h2>
      <p className="mt-1.5 text-sm text-ash">
        Search platform accounts, review contact details and keep user roles
        up to date.
      </p>
    </div>
  </header>
)

function UsersSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="h-14 w-56 animate-pulse rounded-lg bg-line" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {userStatCards.map((card) => (
          <span
            key={card.key}
            className="h-28 animate-pulse rounded-xl border border-line bg-white"
          />
        ))}
      </div>
      <span className="h-36 animate-pulse rounded-xl border border-line bg-white" />
      <span className="h-80 animate-pulse rounded-xl border border-line bg-white" />
    </div>
  )
}

function StatusCard({ icon, iconClass, title, message, children }) {
  return (
    <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
      <span
        className={`mx-auto flex size-12 items-center justify-center rounded-full ${iconClass}`}
      >
        {icon}
      </span>
      <h3 className="mt-4 text-base font-semibold text-navy">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
        {message}
      </p>
      {children ? <div className="mt-5 flex justify-center">{children}</div> : null}
    </div>
  )
}

export default function AdminUsersPage() {
  const auth = useAuth()
  const [userList, setUserList] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [loadedKey, setLoadedKey] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [roleChange, setRoleChange] = useState(null)
  const [changeState, setChangeState] = useState({ pending: false, error: "" })
  const [notice, setNotice] = useState(null)
  const [highlightId, setHighlightId] = useState(null)
  const highlightTimerRef = useRef(null)
  // Mirrors changeState.pending synchronously so a double click cannot fire
  // two role updates before React re-renders with the disabled button.
  const changeBusyRef = useRef(false)

  useEffect(() => () => clearTimeout(highlightTimerRef.current), [])

  const isAdmin =
    auth.status === "authenticated" && auth.user?.role === "admin"
  // Identifies whose list is currently loaded, so switching accounts never
  // shows the previous session's users.
  const sessionKey =
    auth.status === "authenticated"
      ? `${auth.user?.email ?? ""}:${auth.user?.role ?? ""}`
      : ""

  // The list can only be fetched once the session is known: the API attaches
  // the JWT itself, so a request fired too early would fail as
  // unauthenticated. All setState happens inside the async callbacks.
  useEffect(() => {
    if (!isAdmin) return undefined

    let active = true

    fetchAdminUsers()
      .then((list) => {
        if (!active) return
        setUserList(list)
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
  }, [isAdmin, sessionKey, reloadKey])

  const status =
    auth.status === "loading"
      ? "loading"
      : auth.status !== "authenticated"
        ? "signed-out"
        : auth.user?.role !== "admin"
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

  function handleRetry() {
    setLoadError(null)
    setLoadedKey("")
    setReloadKey((key) => key + 1)
  }

  function handleRoleSelect(user, nextRole) {
    setChangeState({ pending: false, error: "" })
    setRoleChange({ user, nextRole })
  }

  function handleCancelRoleChange() {
    if (changeBusyRef.current) return
    setChangeState({ pending: false, error: "" })
    setRoleChange(null)
  }

  async function handleConfirmRoleChange() {
    if (!roleChange || changeBusyRef.current) return

    const { user, nextRole } = roleChange
    changeBusyRef.current = true
    setChangeState({ pending: true, error: "" })

    try {
      const updated = await updateUserRole(user.id, nextRole)
      setUserList((current) =>
        current.map((item) =>
          item.id === user.id ? (updated ?? { ...item, role: nextRole }) : item
        )
      )
      setChangeState({ pending: false, error: "" })
      setRoleChange(null)
      setNotice({
        tone: "success",
        message: `${user.name} is now a ${roleMeta(nextRole).label}.`,
      })
      setHighlightId(user.id)
      clearTimeout(highlightTimerRef.current)
      highlightTimerRef.current = setTimeout(
        () => setHighlightId(null),
        HIGHLIGHT_MS
      )
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        // The account is gone, so drop the row instead of refetching the
        // whole list (which would flash the loading skeleton).
        setChangeState({ pending: false, error: "" })
        setRoleChange(null)
        setUserList((current) => current.filter((item) => item.id !== user.id))
        setNotice({
          tone: "error",
          message: "That account no longer exists.",
        })
        return
      }

      setChangeState({
        pending: false,
        error: toErrorMessage(
          error,
          "We could not update this role. Please try again."
        ),
      })
    } finally {
      changeBusyRef.current = false
    }
  }

  if (status === "loading") {
    return <UsersSkeleton />
  }

  if (status === "signed-out") {
    return (
      <div className="flex flex-col gap-6">
        {PAGE_HEADER}
        <StatusCard
          icon={<AlertTriangle className="size-6" aria-hidden="true" />}
          iconClass="bg-danger/10 text-danger"
          title={SIGNED_OUT_COPY.title}
          message={SIGNED_OUT_COPY.message}
        >
          <Button
            type="button"
            render={<Link href="/sign-in" />}
            nativeButton={false}
            className="bg-teal text-white hover:bg-teal-hover"
          >
            Sign In
          </Button>
        </StatusCard>
      </div>
    )
  }

  if (status === "forbidden") {
    return (
      <div className="flex flex-col gap-6">
        {PAGE_HEADER}
        <StatusCard
          icon={<Lock className="size-6" aria-hidden="true" />}
          iconClass="bg-amber-100 text-amber-700"
          title={FORBIDDEN_COPY.title}
          message={FORBIDDEN_COPY.message}
        >
          <Button
            type="button"
            render={<Link href="/dashboard" />}
            nativeButton={false}
            variant="outline"
            className="border-line bg-white text-navy hover:bg-surface"
          >
            Back to Dashboard
          </Button>
        </StatusCard>
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="flex flex-col gap-6">
        {PAGE_HEADER}
        <StatusCard
          icon={<AlertTriangle className="size-6" aria-hidden="true" />}
          iconClass="bg-danger/10 text-danger"
          title="We couldn&apos;t load your users"
          message={toErrorMessage(
            loadError,
            "Something went wrong while fetching the user list. Please try again."
          )}
        >
          <Button
            type="button"
            onClick={handleRetry}
            className="bg-teal text-white hover:bg-teal-hover"
          >
            Try Again
          </Button>
        </StatusCard>
      </div>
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

      {notice ? (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={
            notice.tone === "error"
              ? "flex items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              : "flex items-start justify-between gap-3 rounded-xl border border-teal/30 bg-teal-light px-4 py-3 text-sm text-teal-hover"
          }
        >
          <p className="flex items-center gap-2">
            {notice.tone === "error" ? (
              <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            )}
            {notice.message}
          </p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 transition-colors hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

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
          currentUserId={auth.user?.id ?? null}
          highlightId={highlightId}
          onRoleSelect={handleRoleSelect}
        />
      )}

      <ChangeRoleDialog
        change={roleChange}
        isSubmitting={changeState.pending}
        error={changeState.error}
        onCancel={handleCancelRoleChange}
        onConfirm={handleConfirmRoleChange}
      />
    </div>
  )
}
