import Image from "next/image"
import { Check, Eye, X } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import ApprovalStatusBadge from "@/components/dashboard/technician/ApprovalStatusBadge"
import { serviceCategoryLabel } from "@/lib/my-services"
import { serviceModeLabel } from "@/lib/services"
import { formatCurrency, formatDate } from "@/lib/customer-dashboard"

function ServiceActions({ service, onView, onApprove, onReject }) {
  const isPending = service.approvalStatus === "pending"

  return (
    <div className="flex flex-wrap items-center gap-2">
      {isPending ? (
        <>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onApprove(service)}
            className="text-teal-hover hover:bg-teal-light/40 hover:text-teal-hover"
          >
            <Check aria-hidden="true" />
            Approve
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onReject(service)}
            className="text-danger hover:bg-danger/10 hover:text-danger"
          >
            <X aria-hidden="true" />
            Reject
          </Button>
        </>
      ) : null}
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={() => onView(service)}
        className="text-teal-hover hover:bg-teal-light/40 hover:text-teal-hover"
      >
        <Eye aria-hidden="true" />
        View Details
      </Button>
    </div>
  )
}

function ServicesTable({
  services,
  highlightId,
  onView,
  onApprove,
  onReject,
}) {
  return (
    <div className="hidden xl:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[18%] py-3 pl-5 pr-3">Service</th>
            <th className="w-[14%] px-3 py-3">Technician</th>
            <th className="w-[7%] px-3 py-3">Price</th>
            <th className="w-[8%] px-3 py-3">Duration</th>
            <th className="w-[9%] px-3 py-3">Mode</th>
            <th className="w-[8%] px-3 py-3">Area</th>
            <th className="w-[8%] px-3 py-3">Submitted</th>
            <th className="w-[13%] px-3 py-3">Status</th>
            <th className="w-[15%] py-3 pl-3 pr-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {services.map((service) => (
            <tr
              key={service.id}
              className={cn(
                "hover:bg-surface",
                highlightId === service.id && "bg-teal-light/40"
              )}
            >
              <td className="py-4 pl-5 pr-3 align-top">
                <div className="flex items-start gap-3">
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-line">
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      sizes="40px"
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
              <td className="px-3 py-4 align-top">
                <p className="leading-snug break-words text-ash">
                  {service.technicianName}
                </p>
                <p className="mt-1 text-xs break-all text-ash">
                  {service.technicianEmail}
                </p>
              </td>
              <td className="px-3 py-4 align-top font-medium whitespace-nowrap text-navy">
                {formatCurrency(service.basePrice)}
              </td>
              <td className="px-3 py-4 align-top break-words text-ash">
                {service.estimatedDuration}
              </td>
              <td className="px-3 py-4 align-top break-words text-ash">
                {serviceModeLabel(service.serviceMode)}
              </td>
              <td className="px-3 py-4 align-top break-words text-ash">
                {service.serviceArea}
              </td>
              <td className="px-3 py-4 align-top text-ash">
                {formatDate(service.createdAt)}
              </td>
              <td className="px-3 py-4 align-top">
                <ApprovalStatusBadge
                  approvalStatus={service.approvalStatus}
                />
              </td>
              <td className="py-4 pl-3 pr-5 align-top">
                <ServiceActions
                  service={service}
                  onView={onView}
                  onApprove={onApprove}
                  onReject={onReject}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ServiceCardList({
  services,
  highlightId,
  onView,
  onApprove,
  onReject,
}) {
  return (
    <ul className="flex flex-col gap-3">
      {services.map((service) => (
        <li
          key={service.id}
          className={cn(
            "rounded-xl border border-line bg-white p-4",
            highlightId === service.id && "border-teal/40 bg-teal-light/40"
          )}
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
              <p className="mt-1 break-words text-xs text-ash">
                {service.technicianName} · {service.technicianEmail}
              </p>
            </div>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-ash">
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
              <dt className="font-medium">Submitted</dt>
              <dd className="mt-0.5">{formatDate(service.createdAt)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="font-medium">Service Area</dt>
              <dd className="mt-0.5 break-words">{service.serviceArea}</dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-line pt-3">
            <ServiceActions
              service={service}
              onView={onView}
              onApprove={onApprove}
              onReject={onReject}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function ServicesList({
  services,
  highlightId,
  onView,
  onApprove,
  onReject,
}) {
  return (
    <section
      className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Services list"
    >
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-navy">All Services</h2>
        <p className="mt-0.5 text-xs text-ash">
          {services.length} service{services.length === 1 ? "" : "s"} shown
        </p>
      </div>

      <ServicesTable
        services={services}
        highlightId={highlightId}
        onView={onView}
        onApprove={onApprove}
        onReject={onReject}
      />
      <div className="p-5 xl:hidden">
        <ServiceCardList
          services={services}
          highlightId={highlightId}
          onView={onView}
          onApprove={onApprove}
          onReject={onReject}
        />
      </div>
    </section>
  )
}
