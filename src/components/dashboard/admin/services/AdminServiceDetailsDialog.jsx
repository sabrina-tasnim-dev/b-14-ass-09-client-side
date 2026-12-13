import Image from "next/image"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import ApprovalStatusBadge from "@/components/dashboard/technician/ApprovalStatusBadge"
import AvailabilityStatusBadge from "@/components/dashboard/technician/AvailabilityStatusBadge"
import { serviceCategoryLabel } from "@/lib/my-services"
import { serviceModeLabel } from "@/lib/services"
import { formatCurrency, formatDate } from "@/lib/customer-dashboard"

function DetailGroup({ title, children }) {
  return (
    <div className="min-w-0 rounded-lg border border-line bg-surface p-4">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-ash">
        {title}
      </h3>
      <div className="mt-2.5">{children}</div>
    </div>
  )
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1 text-sm">
      <dt className="shrink-0 pr-1 text-ash">{label}</dt>
      <dd className="min-w-0 break-words text-right font-medium text-navy">
        {value}
      </dd>
    </div>
  )
}

// Complete read-only view of a submitted service, used by the admin review
// queue so every field of the `services` document can be inspected before
// an approval decision is made.
export default function AdminServiceDetailsDialog({ service, onClose }) {
  if (!service) return null

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent
        aria-label="Service details"
        className="overflow-x-hidden"
      >
        <DialogHeader>
          <DialogTitle>Service Details</DialogTitle>
          <DialogDescription>
            Submitted {formatDate(service.createdAt)}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 flex items-start gap-4">
          <span className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-line">
            <Image
              src={service.image}
              alt={service.title}
              fill
              sizes="64px"
              className="object-cover"
            />
          </span>
          <div className="min-w-0">
            <p className="font-semibold break-words text-navy">
              {service.title}
            </p>
            <p className="mt-0.5 text-sm text-ash">
              {serviceCategoryLabel(service.category)}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <ApprovalStatusBadge approvalStatus={service.approvalStatus} />
              <AvailabilityStatusBadge isAvailable={service.isAvailable} />
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailGroup title="Technician">
            <dl>
              <DetailRow label="Name" value={service.technicianName} />
              <DetailRow label="Email" value={service.technicianEmail} />
            </dl>
          </DetailGroup>

          <DetailGroup title="Service">
            <dl>
              <DetailRow
                label="Base Price"
                value={formatCurrency(service.basePrice)}
              />
              <DetailRow
                label="Duration"
                value={service.estimatedDuration}
              />
              <DetailRow
                label="Mode"
                value={serviceModeLabel(service.serviceMode)}
              />
              <DetailRow label="Service Area" value={service.serviceArea} />
            </dl>
          </DetailGroup>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailGroup title="Availability">
            <dl>
              <DetailRow
                label="Availability"
                value={
                  service.isAvailable ? "Available" : "Unavailable"
                }
              />
              <DetailRow label="Submitted" value={formatDate(service.createdAt)} />
            </dl>
          </DetailGroup>

          <DetailGroup title="Approval">
            <dl>
              <DetailRow
                label="Status"
                value={
                  <ApprovalStatusBadge
                    approvalStatus={service.approvalStatus}
                  />
                }
              />
              <DetailRow
                label="Listing"
                value={
                  service.approvalStatus === "approved"
                    ? service.isAvailable
                      ? "Visible to customers"
                      : "Hidden from customers"
                    : "Not visible to customers"
                }
              />
            </dl>
          </DetailGroup>
        </div>

        <div className="mt-3 min-w-0 rounded-lg border border-line bg-surface p-4">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-ash">
            Description
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed break-words text-navy">
            {service.description}
          </p>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
