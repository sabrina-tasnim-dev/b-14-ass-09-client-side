"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  Plus,
  SearchX,
  Wrench,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import MyServicesFilters from "@/components/dashboard/technician/MyServicesFilters"
import MyServicesList from "@/components/dashboard/technician/MyServicesList"
import MyServicesSkeleton from "@/components/dashboard/technician/MyServicesSkeleton"
import ServiceDetailsDialog from "@/components/dashboard/technician/ServiceDetailsDialog"
import EditServiceDialog from "@/components/dashboard/technician/EditServiceDialog"
import DeleteServiceDialog from "@/components/dashboard/technician/DeleteServiceDialog"
import { useAuth } from "@/hooks/useAuth"
import { ApiError } from "@/lib/api"
import {
  deleteService,
  filterTechnicianServices,
  getMyServices,
  isAuthError,
  isForbiddenError,
  setServiceAvailability,
  toErrorMessage,
  updateServiceDetails,
} from "@/lib/my-services"

const EMPTY_FILTERS = {
  q: "",
  approval: "all",
  availability: "all",
}

const SIGNED_OUT_COPY = {
  title: "Please sign in to view your services",
  message: "Your session has expired. Sign in again to manage your listings.",
}

const FORBIDDEN_COPY = {
  title: "Technician account required",
  message:
    "Service listings can only be managed from a technician account. Switch to your technician profile to continue.",
}

export default function MyServicesPage() {
  const auth = useAuth()
  const [loadError, setLoadError] = useState(null)
  const [loadedKey, setLoadedKey] = useState("")
  const [serviceList, setServiceList] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [detailsService, setDetailsService] = useState(null)
  const [editService, setEditService] = useState(null)
  const [deleteServiceTarget, setDeleteServiceTarget] = useState(null)
  const [editState, setEditState] = useState({ pending: false, error: "" })
  const [deleteState, setDeleteState] = useState({ pending: false, error: "" })
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState(null)
  // Mirrors busyId synchronously so a double click cannot fire two toggles
  // before React re-renders with the disabled button.
  const busyRef = useRef(false)
  const editBusyRef = useRef(false)
  const deleteBusyRef = useRef(false)

  const isTechnician =
    auth.status === "authenticated" && auth.user?.role === "technician"
  // Identifies whose list is currently loaded, so switching accounts never
  // shows the previous technician's services.
  const sessionKey =
    auth.status === "authenticated"
      ? `${auth.user?.email ?? ""}:${auth.user?.role ?? ""}`
      : ""

  // The list can only be fetched once the session is known: the API attaches
  // the JWT itself, so a request fired too early would fail as
  // unauthenticated. All setState happens inside the async callbacks.
  useEffect(() => {
    if (!isTechnician) return undefined

    let active = true

    getMyServices()
      .then((list) => {
        if (!active) return
        setServiceList(list)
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
  }, [isTechnician, sessionKey, reloadKey])

  const status =
    auth.status === "loading"
      ? "loading"
      : auth.status !== "authenticated"
        ? "signed-out"
        : auth.user?.role !== "technician"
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

  const results = useMemo(
    () => filterTechnicianServices(serviceList, filters),
    [serviceList, filters]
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

  async function handleToggleAvailability(service) {
    if (busyRef.current) return

    const nextAvailable = !service.isAvailable
    busyRef.current = true
    setBusyId(service.id)

    try {
      const updated = await setServiceAvailability(service.id, nextAvailable)
      setServiceList((current) =>
        current.map((item) =>
          item.id === service.id ? { ...item, ...(updated ?? {}) } : item
        )
      )
      setNotice({
        tone: "success",
        message: `${service.title} is now ${
          nextAvailable ? "available" : "unavailable"
        }.`,
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setNotice({
          tone: "error",
          message: "That service no longer exists.",
        })
        handleRetry()
        return
      }

      setNotice({
        tone: "error",
        message: toErrorMessage(
          error,
          "We could not update availability. Please try again."
        ),
      })
    } finally {
      busyRef.current = false
      setBusyId(null)
    }
  }

  async function handleSaveService(service, details) {
    if (editBusyRef.current) return
    editBusyRef.current = true
    setEditState({ pending: true, error: "" })

    try {
      const updated = await updateServiceDetails(service.id, details)
      setServiceList((current) =>
        current.map((item) =>
          item.id === service.id ? { ...item, ...(updated ?? {}) } : item
        )
      )
      setEditState({ pending: false, error: "" })
      setEditService(null)
      setNotice({
        tone: "success",
        message: `${details.title} was updated and is pending admin approval.`,
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setEditState({ pending: false, error: "" })
        setEditService(null)
        setNotice({ tone: "error", message: "That service no longer exists." })
        handleRetry()
        return
      }

      setEditState({
        pending: false,
        error: toErrorMessage(
          error,
          "We could not save your changes. Please try again."
        ),
      })
    } finally {
      editBusyRef.current = false
    }
  }

  async function handleDeleteService(service) {
    if (deleteBusyRef.current) return
    deleteBusyRef.current = true
    setDeleteState({ pending: true, error: "" })

    try {
      await deleteService(service.id)
      setServiceList((current) =>
        current.filter((item) => item.id !== service.id)
      )
      setDeleteState({ pending: false, error: "" })
      setDeleteServiceTarget(null)
      setNotice({ tone: "success", message: `${service.title} was deleted.` })
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setDeleteState({ pending: false, error: "" })
        setDeleteServiceTarget(null)
        setNotice({ tone: "error", message: "That service no longer exists." })
        handleRetry()
        return
      }

      setDeleteState({
        pending: false,
        error: toErrorMessage(
          error,
          "We could not delete this service. Please try again."
        ),
      })
    } finally {
      deleteBusyRef.current = false
    }
  }

  const pageHeader = (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold text-navy">My Services</h2>
        <p className="mt-1.5 text-sm text-ash">
          Manage your listed repair services, availability and approval
          status.
        </p>
      </div>
      <Button
        type="button"
        render={<Link href="/dashboard/technician/add-service" />}
        nativeButton={false}
        className="h-10 w-fit shrink-0 bg-teal px-4 text-white hover:bg-teal-hover"
      >
        <Plus aria-hidden="true" />
        Add New Service
      </Button>
    </header>
  )

  if (status === "loading") {
    return <MyServicesSkeleton />
  }

  if (status === "signed-out") {
    return (
      <div className="flex flex-col gap-6">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold text-navy">My Services</h2>
          <p className="mt-1.5 text-sm text-ash">
            Manage your listed repair services, availability and approval
            status.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-navy">
            {SIGNED_OUT_COPY.title}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
            {SIGNED_OUT_COPY.message}
          </p>
          <Button
            type="button"
            render={<Link href="/sign-in" />}
            nativeButton={false}
            className="mt-5 bg-teal text-white hover:bg-teal-hover"
          >
            Sign In
          </Button>
        </div>
      </div>
    )
  }

  if (status === "forbidden") {
    return (
      <div className="flex flex-col gap-6">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold text-navy">My Services</h2>
          <p className="mt-1.5 text-sm text-ash">
            Manage your listed repair services, availability and approval
            status.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <Lock className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-navy">
            {FORBIDDEN_COPY.title}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
            {FORBIDDEN_COPY.message}
          </p>
          <Button
            type="button"
            render={<Link href="/dashboard" />}
            nativeButton={false}
            variant="outline"
            className="mt-5 border-line bg-white text-navy hover:bg-surface"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="flex flex-col gap-6">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold text-navy">My Services</h2>
          <p className="mt-1.5 text-sm text-ash">
            Manage your listed repair services, availability and approval
            status.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-navy">
            We couldn&apos;t load your services
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
            {toErrorMessage(
              loadError,
              "Something went wrong while fetching your services. Please try again."
            )}
          </p>
          <Button
            type="button"
            onClick={handleRetry}
            className="mt-5 bg-teal text-white hover:bg-teal-hover"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {pageHeader}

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

      <MyServicesFilters
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {serviceList.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <Wrench className="mx-auto size-10 text-ash" aria-hidden="true" />
          <h3 className="mt-4 text-base font-semibold text-navy">
            You have no services yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Add your first service to start receiving repair requests from
            customers.
          </p>
          <Button
            type="button"
            render={<Link href="/dashboard/technician/add-service" />}
            nativeButton={false}
            className="mt-5 bg-teal text-white hover:bg-teal-hover"
          >
            <Plus aria-hidden="true" />
            Add New Service
          </Button>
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
            Try a different search term or status, or clear the filters to see
            all your services.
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
        <MyServicesList
          services={results}
          busyId={busyId}
          onView={setDetailsService}
          onEdit={setEditService}
          onDelete={setDeleteServiceTarget}
          onToggle={handleToggleAvailability}
        />
      )}

      <ServiceDetailsDialog
        service={detailsService}
        onClose={() => setDetailsService(null)}
      />
      <EditServiceDialog
        key={editService?.id ?? "no-service"}
        service={editService}
        isSubmitting={editState.pending}
        error={editState.error}
        onSave={handleSaveService}
        onClose={() => {
          if (editState.pending) return
          setEditState({ pending: false, error: "" })
          setEditService(null)
        }}
      />
      <DeleteServiceDialog
        service={deleteServiceTarget}
        isSubmitting={deleteState.pending}
        error={deleteState.error}
        onConfirm={handleDeleteService}
        onClose={() => {
          if (deleteState.pending) return
          setDeleteState({ pending: false, error: "" })
          setDeleteServiceTarget(null)
        }}
      />
    </div>
  )
}
