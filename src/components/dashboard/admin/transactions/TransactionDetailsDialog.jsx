import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { PaymentStatusBadge } from "@/components/dashboard/customer/StatusBadge"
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

export default function TransactionDetailsDialog({ payment, onClose }) {
  if (!payment) return null

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent
        aria-label="Transaction details"
        className="overflow-x-hidden"
      >
        <DialogHeader>
          <DialogTitle>Transaction Details</DialogTitle>
          <DialogDescription>
            Transaction {payment.transactionId} · initiated by{" "}
            {payment.customerName}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 flex items-start gap-4">
          <div className="min-w-0">
            <p className="font-semibold break-words text-navy">
              {payment.serviceTitle}
            </p>
            <p className="mt-0.5 text-sm text-ash">
              Booking {payment.bookingId}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <PaymentStatusBadge paymentStatus={payment.paymentStatus} />
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DetailGroup title="Payment">
            <dl>
              <DetailRow
                label="Amount"
                value={formatCurrency(payment.amount, payment.currency)}
              />
              <DetailRow label="Currency" value={payment.currency} />
              <DetailRow
                label="Payment Status"
                value={
                  <PaymentStatusBadge
                    paymentStatus={payment.paymentStatus}
                  />
                }
              />
              <DetailRow
                label="Paid Date"
                value={formatDate(payment.paidAt)}
              />
            </dl>
          </DetailGroup>

          <DetailGroup title="References">
            <dl>
              <DetailRow label="Transaction ID" value={payment.transactionId} />
              <DetailRow label="Booking ID" value={payment.bookingId} />
              <DetailRow
                label="Stripe Session ID"
                value={payment.stripeSessionId}
              />
            </dl>
          </DetailGroup>

          <DetailGroup title="Customer">
            <dl>
              <DetailRow label="Name" value={payment.customerName} />
              <DetailRow label="Email" value={payment.customerEmail} />
            </dl>
          </DetailGroup>

          <DetailGroup title="Technician">
            <dl>
              <DetailRow label="Name" value={payment.technicianName} />
              <DetailRow label="Email" value={payment.technicianEmail} />
            </dl>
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
