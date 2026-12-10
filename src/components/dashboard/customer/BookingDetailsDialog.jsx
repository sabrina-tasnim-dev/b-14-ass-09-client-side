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
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/customer/StatusBadge"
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
      <dd className="min-w-0 break-words break-all text-right font-medium text-navy">
        {value}
      </dd>
    </div>
  )
}

export default function BookingDetailsDialog({ booking, onClose }) {
  if (!booking) return null

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent
        aria-label="Booking details"
        className="overflow-x-hidden"
      >
        <DialogHeader>
          <DialogTitle>Booking Details</DialogTitle>
          <DialogDescription>
            Booking {booking.id} · submitted by {booking.customerName}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 flex items-start gap-4">
          <span className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-line">
            <Image
              src={booking.serviceImage}
              alt={booking.serviceTitle}
              fill
              sizes="64px"
              className="object-cover"
            />
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-navy">{booking.serviceTitle}</p>
            <p className="mt-0.5 text-sm capitalize text-ash">
              {booking.category.replace("-", " ")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <BookingStatusBadge status={booking.status} />
              <PaymentStatusBadge paymentStatus={booking.paymentStatus} />
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailGroup title="Service">
            <dl>
              <DetailRow
                label="Base Price"
                value={formatCurrency(booking.basePrice)}
              />
              <DetailRow
                label="Final Amount"
                value={
                  booking.finalAmount === null ||
                  booking.finalAmount === undefined
                    ? "—"
                    : formatCurrency(booking.finalAmount)
                }
              />
              <DetailRow
                label="Preferred Date"
                value={formatDate(booking.preferredDate)}
              />
            </dl>
          </DetailGroup>

          <DetailGroup title="Technician">
            <dl>
              <DetailRow label="Name" value={booking.technicianName} />
              <DetailRow label="Email" value={booking.technicianEmail} />
            </dl>
          </DetailGroup>

          <DetailGroup title="Customer">
            <dl>
              <DetailRow label="Name" value={booking.customerName} />
              <DetailRow label="Email" value={booking.customerEmail} />
              <DetailRow label="Phone" value={booking.customerPhone} />
            </dl>
          </DetailGroup>

          <DetailGroup title="Request">
            <dl>
              <DetailRow label="Address" value={booking.address} />
            </dl>
            <p className="mt-2 break-words text-sm leading-relaxed text-navy">
              {booking.problemDescription}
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
