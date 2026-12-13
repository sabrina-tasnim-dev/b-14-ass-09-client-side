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
import { BookingStatusBadge } from "@/components/dashboard/customer/StatusBadge"
import { formatCurrency, formatDate } from "@/lib/customer-dashboard"

function DetailGroup({ title, className, children }) {
  return (
    <div
      className={`min-w-0 rounded-lg border border-line bg-surface p-4 ${className ?? ""}`}
    >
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
      <dd className="min-w-0 break-words break-all text-right font-medium text-navy">
        {value}
      </dd>
    </div>
  )
}

export default function RequestDetailsDialog({ request, onClose }) {
  if (!request) return null

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent
        aria-label="Request details"
        className="overflow-x-hidden"
      >
        <DialogHeader>
          <DialogTitle>Request Details</DialogTitle>
          <DialogDescription>
            {request.id} · submitted by {request.customerName}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 flex items-start gap-4">
          <span className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-line">
            <Image
              src={request.serviceImage}
              alt={request.serviceTitle}
              fill
              sizes="64px"
              className="object-cover"
            />
          </span>
          <div className="min-w-0">
            <p className="break-words font-semibold text-navy">
              {request.serviceTitle}
            </p>
            <p className="mt-0.5 text-sm capitalize text-ash">
              {request.category.replace("-", " ")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <BookingStatusBadge status={request.status} />
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailGroup title="Service">
            <dl>
              <DetailRow
                label="Base Price"
                value={formatCurrency(request.basePrice)}
              />
              <DetailRow
                label="Final Amount"
                value={
                  request.finalAmount === null ||
                  request.finalAmount === undefined
                    ? "—"
                    : formatCurrency(request.finalAmount)
                }
              />
              <DetailRow
                label="Preferred Date"
                value={formatDate(request.preferredDate)}
              />
            </dl>
          </DetailGroup>

          <DetailGroup title="Customer">
            <dl>
              <DetailRow label="Name" value={request.customerName} />
              <DetailRow label="Email" value={request.customerEmail} />
              <DetailRow label="Phone" value={request.customerPhone} />
            </dl>
          </DetailGroup>

          <DetailGroup title="Service Address" className="sm:col-span-2">
            <p className="break-words text-sm leading-relaxed font-medium text-navy">
              {request.address}
            </p>
          </DetailGroup>

          <DetailGroup title="Problem Description" className="sm:col-span-2">
            <p className="break-words text-sm leading-relaxed text-navy">
              {request.problemDescription}
            </p>
          </DetailGroup>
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
