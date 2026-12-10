import {
  bookingStatusMeta,
  paymentStatusMeta,
} from "@/lib/customer-dashboard"

export function BookingStatusBadge({ status }) {
  const meta = bookingStatusMeta(status)
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
    >
      {meta.label}
    </span>
  )
}

export function PaymentStatusBadge({ paymentStatus }) {
  const meta = paymentStatusMeta(paymentStatus)
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
    >
      {meta.label}
    </span>
  )
}
