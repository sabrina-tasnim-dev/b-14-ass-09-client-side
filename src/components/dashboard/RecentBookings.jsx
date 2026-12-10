import Link from "next/link"
import { ArrowRight, CreditCard, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/StatusBadge"
import {
  canCancelBooking,
  canPayBooking,
  formatDate,
} from "@/lib/customer-dashboard"

function BookingActions({ booking }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {canCancelBooking(booking) ? (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="text-danger hover:bg-danger/10 hover:text-danger"
        >
          <XCircle aria-hidden="true" />
          Cancel
        </Button>
      ) : null}
      {canPayBooking(booking) ? (
        <Button
          type="button"
          size="xs"
          className="bg-teal text-white hover:bg-teal-hover"
        >
          <CreditCard aria-hidden="true" />
          Pay Now
        </Button>
      ) : null}
      <Button
        type="button"
        variant="ghost"
        size="xs"
        render={<Link href="/dashboard/customer/bookings" />}
        nativeButton={false}
        className="text-teal-hover hover:bg-teal-light/40 hover:text-teal-hover"
      >
        View Details
        <ArrowRight aria-hidden="true" />
      </Button>
    </div>
  )
}

function BookingTable({ bookings }) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="px-5 py-3">Service</th>
            <th className="px-5 py-3">Category</th>
            <th className="px-5 py-3">Technician</th>
            <th className="px-5 py-3">Preferred Date</th>
            <th className="px-5 py-3">Status</th>
            <th className="px-5 py-3">Payment</th>
            <th className="px-5 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {bookings.map((booking) => (
            <tr key={booking.id} className="hover:bg-surface">
              <td className="px-5 py-4">
                <p className="font-medium text-navy">{booking.serviceTitle}</p>
              </td>
              <td className="px-5 py-4 capitalize text-ash">
                {booking.category.replace("-", " ")}
              </td>
              <td className="px-5 py-4 text-ash">
                {booking.technicianName}
              </td>
              <td className="px-5 py-4 whitespace-nowrap text-ash">
                {formatDate(booking.preferredDate)}
              </td>
              <td className="px-5 py-4">
                <BookingStatusBadge status={booking.status} />
              </td>
              <td className="px-5 py-4">
                <PaymentStatusBadge paymentStatus={booking.paymentStatus} />
              </td>
              <td className="px-5 py-4">
                <BookingActions booking={booking} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BookingCardList({ bookings }) {
  return (
    <ul className="flex flex-col gap-3 p-5 pt-4 md:hidden">
      {bookings.map((booking) => (
        <li
          key={booking.id}
          className="rounded-xl border border-line bg-white p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-medium text-navy">
                {booking.serviceTitle}
              </p>
              <p className="mt-0.5 text-xs capitalize text-ash">
                {booking.category.replace("-", " ")}
              </p>
            </div>
            <BookingStatusBadge status={booking.status} />
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-ash">
            <div>
              <dt className="font-medium">Technician</dt>
              <dd className="mt-0.5">{booking.technicianName}</dd>
            </div>
            <div>
              <dt className="font-medium">Preferred Date</dt>
              <dd className="mt-0.5">{formatDate(booking.preferredDate)}</dd>
            </div>
          </dl>

          <div className="mt-3 flex flex-col items-start gap-3 border-t border-line pt-3">
            <PaymentStatusBadge paymentStatus={booking.paymentStatus} />
            <BookingActions booking={booking} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function RecentBookings({ bookings }) {
  return (
    <section className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-navy">Recent Bookings</h2>
        <Link
          href="/dashboard/customer/bookings"
          className="text-sm font-medium text-teal-hover underline-offset-4 transition-colors hover:text-teal hover:underline outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-teal/50"
        >
          View All Bookings
        </Link>
      </div>

      {bookings.length === 0 ? (
        <p className="px-5 py-8 text-sm text-ash">
          You have not booked any services yet.
        </p>
      ) : (
        <>
          <BookingTable bookings={bookings} />
          <BookingCardList bookings={bookings} />
        </>
      )}
    </section>
  )
}
