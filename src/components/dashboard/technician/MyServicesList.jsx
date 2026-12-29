import Image from "next/image"
import { Eye, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import ApprovalStatusBadge from "@/components/dashboard/technician/ApprovalStatusBadge"
import AvailabilityStatusBadge from "@/components/dashboard/technician/AvailabilityStatusBadge"
import { serviceCategoryLabel } from "@/lib/my-services"
import { serviceModeLabel } from "@/lib/services"
import { formatCurrency, formatDate } from "@/lib/customer-dashboard"
import { cn } from "cn"

function AvailabilityToggle({ service, onToggle, disabled = false }) {
  const available = service.isAvailable

  return (
    <button
      type="button"
      role="switch"
      aria-checked={available}
      aria-busy={disabled || undefined}
      disabled={disabled}
      aria-label={`Mark ${service.title} as ${available ? "unavailable" : "available"}`}
      onClick={() => onToggle(service)}
      className={cn(
        "inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-teal/40 disabled:cursor-wait disabled:opacity-60",
        available ? "justify-end bg-teal" : "justify-start bg-line"
      )}
    >
      <span className="size-5 rounded-full bg-white shadow-sm" />
    </button>
  )
}

function ServiceActions({ service, busyId, onView, onEdit, onDelete, onToggle }) {
  const disabled = busyId === service.id

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={() => onView(service)}
        disabled={disabled}
        className="text-teal-hover hover:bg-teal-light/40 hover:text-teal-hover"
      >
        <Eye aria-hidden="true" />
        View Details
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={() => onEdit(service)}
        disabled={disabled}
        className="text-navy hover:bg-surface hover:text-navy"
      >
        <Pencil aria-hidden="true" />
        Edit
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={() => onDelete(service)}
        disabled={disabled}
        className="text-danger hover:bg-danger/10 hover:text-danger"
      >
        <Trash2 aria-hidden="true" />
        Delete
      </Button>
      <AvailabilityToggle
        service={service}
        onToggle={onToggle}
        disabled={disabled}
      />
    </div>
  )
}

function ServicesTable({ services, busyId, onView, onEdit, onDelete, onToggle }) {
  return (
    <div className="hidden md:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[28%] py-3 pl-5 pr-3">Service</th>
            <th className="w-[9%] px-3 py-3">Price</th>
            <th className="w-[10%] px-3 py-3">Duration</th>
            <th className="w-[11%] px-3 py-3">Mode</th>
            <th className="w-[14%] px-3 py-3">Status</th>
            <th className="w-[10%] px-3 py-3">Created</th>
            <th className="w-[18%] py-3 pl-3 pr-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {services.map((service) => (
            <tr key={service.id} className="hover:bg-surface">
              <td className="py-4 pl-5 pr-3 align-top">
                <div className="flex items-start gap-3">
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-line">
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium leading-snug break-words text-navy">
                      {service.title}
                    </p>
                    <p className="mt-1 text-xs break-words text-ash">
                      {serviceCategoryLabel(service.category)}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-3 py-4 align-top font-medium text-navy">
                {formatCurrency(service.basePrice)}
              </td>
              <td className="px-3 py-4 align-top break-words text-ash">
                {service.estimatedDuration}
              </td>
              <td className="px-3 py-4 align-top break-words text-ash">
                {serviceModeLabel(service.serviceMode)}
              </td>
              <td className="px-3 py-4 align-top">
                <div className="flex flex-col items-start gap-1.5">
                  <ApprovalStatusBadge
                    approvalStatus={service.approvalStatus}
                  />
                  <AvailabilityStatusBadge isAvailable={service.isAvailable} />
                </div>
              </td>
              <td className="px-3 py-4 align-top text-ash">
                <span className="whitespace-nowrap">
                  {formatDate(service.createdAt)}
                </span>
              </td>
              <td className="py-4 pl-3 pr-5 align-top">
                <ServiceActions
                  service={service}
                  busyId={busyId}
                  onView={onView}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onToggle={onToggle}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ServiceCardList({ services, busyId, onView, onEdit, onDelete, onToggle }) {
  return (
    <ul className="flex flex-col gap-3 md:hidden">
      {services.map((service) => (
        <li
          key={service.id}
          className="rounded-xl border border-line bg-white p-4"
        >
          <div className="flex items-start gap-3">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-line">
              <Image
                src={service.image}
                alt={service.title}
                fill
                sizes="48px"
                className="object-cover"
              />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 flex-1 font-medium leading-snug break-words text-navy">
                  {service.title}
                </p>
                <ApprovalStatusBadge approvalStatus={service.approvalStatus} />
              </div>
              <p className="mt-0.5 text-xs text-ash">
                {serviceCategoryLabel(service.category)}
              </p>
              <div className="mt-2">
                <AvailabilityStatusBadge isAvailable={service.isAvailable} />
              </div>
            </div>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-ash">
            <div>
              <dt className="font-medium">Base Price</dt>
              <dd className="mt-0.5 text-sm font-semibold text-navy">
                {formatCurrency(service.basePrice)}
              </dd>
            </div>
            <div>
              <dt className="font-medium">Duration</dt>
              <dd className="mt-0.5">{service.estimatedDuration}</dd>
            </div>
            <div>
              <dt className="font-medium">Mode</dt>
              <dd className="mt-0.5">{serviceModeLabel(service.serviceMode)}</dd>
            </div>
            <div>
              <dt className="font-medium">Created</dt>
              <dd className="mt-0.5">{formatDate(service.createdAt)}</dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-line pt-3">
            <ServiceActions
              service={service}
              busyId={busyId}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggle={onToggle}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function MyServicesList({
  services,
  busyId = null,
  onView,
  onEdit,
  onDelete,
  onToggle,
}) {
  return (
    <section className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-navy">All Services</h2>
        <p className="mt-0.5 text-xs text-ash">
          {services.length} service{services.length === 1 ? "" : "s"} shown
        </p>
      </div>
      <ServicesTable
        services={services}
        busyId={busyId}
        onView={onView}
        onEdit={onEdit}
        onDelete={onDelete}
        onToggle={onToggle}
      />
      <div className="p-5 md:hidden">
        <ServiceCardList
          services={services}
          busyId={busyId}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggle={onToggle}
        />
      </div>
    </section>
  )
}
