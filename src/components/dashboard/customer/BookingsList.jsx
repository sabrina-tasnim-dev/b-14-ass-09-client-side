import Image from "next/image"
import { CreditCard, Eye, Loader2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/customer/StatusBadge"
import {
  canCancelBooking,
  canPayBooking,
  formatCurrency,
  formatDate,
} from "@/lib/customer-dashboard"

function BookingActions({
  booking,
  onViewDetails,
  onCancelBooking,
  onPayBooking,
  payingId,
}) {
  const showPaidBadge =
    booking.paymentStatus === "paid" && !canPayBooking(booking)
  const isPaying = payingId === booking.id

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={() => onViewDetails(booking)}
        className="text-teal-hover hover:bg-teal-light/40 hover:text-teal-hover"
      >
        <Eye aria-hidden="true" />
        View Details
      </Button>

      {canCancelBooking(booking) ? (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => onCancelBooking(booking)}
          className="text-danger hover:bg-danger/10 hover:text-danger"
        >
          <XCircle aria-hidden="true" />
          Cancel Booking
        </Button>
      ) : null}

      {canPayBooking(booking) ? (
        <Button
          type="button"
          size="xs"
          disabled={isPaying}
          onClick={() => onPayBooking?.(booking)}
          className="bg-teal text-white hover:bg-teal-hover"
        >
          {isPaying ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <CreditCard aria-hidden="true" />
          )}
          {isPaying ? "Redirecting…" : "Pay Now"}
        </Button>
      ) : null}

      {showPaidBadge ? <PaymentStatusBadge paymentStatus="paid" /> : null}
    </div>
  )
}

function BookingAmount({ booking }) {
  if (booking.finalAmount === null || booking.finalAmount === undefined) {
    return <span className="text-ash">—</span>
  }

  const showBasePrice =
    booking.basePrice !== null &&
    booking.basePrice !== undefined &&
    booking.basePrice !== booking.finalAmount

  return (
    <span className="flex flex-col">
      <span className="font-medium text-navy">
        {formatCurrency(booking.finalAmount)}
      </span>
      {showBasePrice ? (
        <span className="text-xs text-ash">
          base {formatCurrency(booking.basePrice)}
        </span>
      ) : null}
    </span>
  )
}

function BookingsTable({
  bookings,
  onViewDetails,
  onCancelBooking,
  onPayBooking,
  payingId,
}) {
  return (
    <div className="hidden md:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[29%] py-3 pl-5 pr-3">Service</th>
            <th className="w-[14%] px-3 py-3">Technician</th>
            <th className="w-[16%] px-3 py-3">Preferred Date</th>
            <th className="w-[16%] px-3 py-3">Status</th>
            <th className="w-[12%] px-3 py-3">Amount</th>
            <th className="w-[23%] py-3 pl-3 pr-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {bookings.map((booking) => (
            <tr key={booking.id} className="hover:bg-surface">
              <td className="py-4 pl-5 pr-3 align-top">
                <div className="flex items-start gap-3">
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-line">
                    <Image
                      src={booking.serviceImage}
                      alt={booking.serviceTitle}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium leading-snug break-words text-navy">
                      {booking.serviceTitle}
                    </p>
                    <p className="mt-1 text-xs capitalize break-words text-ash">
                      {booking.category.replace("-", " ")}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-3 py-4 align-top break-words text-ash">
                {booking.technicianName}
              </td>
              <td className="px-3 py-4 align-top whitespace-nowrap text-ash">
                {formatDate(booking.preferredDate)}
              </td>
              <td className="px-3 py-4 align-top">
                <div className="flex flex-col items-start gap-1.5">
                  <BookingStatusBadge status={booking.status} />
                  <PaymentStatusBadge paymentStatus={booking.paymentStatus} />
                </div>
              </td>
              <td className="px-3 py-4 align-top">
                <BookingAmount booking={booking} />
              </td>
              <td className="py-4 pl-3 pr-5 align-top">
                <BookingActions
                  booking={booking}
                  onViewDetails={onViewDetails}
                  onCancelBooking={onCancelBooking}
                  onPayBooking={onPayBooking}
                  payingId={payingId}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BookingsCardList({
  bookings,
  onViewDetails,
  onCancelBooking,
  onPayBooking,
  payingId,
}) {
  return (
    <ul className="flex flex-col gap-3 md:hidden">
      {bookings.map((booking) => (
        <li
          key={booking.id}
          className="rounded-xl border border-line bg-white p-4"
        >
          <div className="flex items-start gap-3">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-line">
              <Image
                src={booking.serviceImage}
                alt={booking.serviceTitle}
                fill
                sizes="48px"
                className="object-cover"
              />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 flex-1 font-medium leading-snug break-words text-navy">
                  {booking.serviceTitle}
                </p>
                <BookingStatusBadge status={booking.status} />
              </div>
              <p className="mt-0.5 text-xs capitalize text-ash">
                {booking.category.replace("-", " ")}
              </p>
            </div>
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
            <div>
              <dt className="font-medium">Payment</dt>
              <dd className="mt-0.5">
                <PaymentStatusBadge paymentStatus={booking.paymentStatus} />
              </dd>
            </div>
            <div>
              <dt className="font-medium">Amount</dt>
              <dd className="mt-0.5">
                <BookingAmount booking={booking} />
              </dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-line pt-3">
            <BookingActions
              booking={booking}
              onViewDetails={onViewDetails}
              onCancelBooking={onCancelBooking}
              onPayBooking={onPayBooking}
              payingId={payingId}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function BookingsList({
  bookings,
  onViewDetails,
  onCancelBooking,
  onPayBooking,
  payingId = null,
}) {
  return (
    <section className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-navy">All Bookings</h2>
        <p className="mt-0.5 text-xs text-ash">
          {bookings.length} booking{bookings.length === 1 ? "" : "s"} shown
        </p>
      </div>
      <BookingsTable
        bookings={bookings}
        onViewDetails={onViewDetails}
        onCancelBooking={onCancelBooking}
        onPayBooking={onPayBooking}
        payingId={payingId}
      />
      <div className="p-5 md:hidden">
        <BookingsCardList
          bookings={bookings}
          onViewDetails={onViewDetails}
          onCancelBooking={onCancelBooking}
          onPayBooking={onPayBooking}
          payingId={payingId}
        />
      </div>
    </section>
  )
}
