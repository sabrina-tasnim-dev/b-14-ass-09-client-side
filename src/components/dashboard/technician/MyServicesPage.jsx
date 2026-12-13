"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Plus, SearchX, Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import MyServicesFilters from "@/components/dashboard/technician/MyServicesFilters"
import MyServicesList from "@/components/dashboard/technician/MyServicesList"
import ServiceDetailsDialog from "@/components/dashboard/technician/ServiceDetailsDialog"
import EditServiceDialog from "@/components/dashboard/technician/EditServiceDialog"
import DeleteServiceDialog from "@/components/dashboard/technician/DeleteServiceDialog"
import { filterTechnicianServices } from "@/lib/my-services"

const EMPTY_FILTERS = {
  q: "",
  approval: "all",
  availability: "all",
}

export default function MyServicesPage({ services }) {
  const [serviceList, setServiceList] = useState(services)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [detailsService, setDetailsService] = useState(null)
  const [editService, setEditService] = useState(null)
  const [deleteService, setDeleteService] = useState(null)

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

  function handleToggleAvailability(service) {
    setServiceList((current) =>
      current.map((item) =>
        item.id === service.id
          ? { ...item, isAvailable: !item.isAvailable }
          : item
      )
    )
  }

  function handleDeleteService(service) {
    setServiceList((current) =>
      current.filter((item) => item.id !== service.id)
    )
    setDeleteService(null)
  }

  return (
    <div className="flex flex-col gap-6">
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
          onView={setDetailsService}
          onEdit={setEditService}
          onDelete={setDeleteService}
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
        onClose={() => setEditService(null)}
      />
      <DeleteServiceDialog
        service={deleteService}
        onConfirm={handleDeleteService}
        onClose={() => setDeleteService(null)}
      />
    </div>
  )
}
