"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, CreditCard, Loader2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/customer/StatusBadge"
import { ApiError } from "@/lib/api"
import { startCheckout, toErrorMessage } from "@/lib/payments"
import { showToast } from "@/components/ui/toast"
import {
  canCancelBooking,
  canPayBooking,
  formatDate,
} from "@/lib/customer-dashboard"

function BookingActions({ booking, payingId, onPayNow }) {
  const isPaying = payingId === booking.id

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
          disabled={isPaying}
          onClick={() => onPayNow(booking)}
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

function BookingTable({ bookings, payingId, onPayNow }) {
  return (
    <div className="hidden md:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[26%] py-3 pl-5 pr-3">Service</th>
            <th className="w-[15%] px-3 py-3">Technician</th>
            <th className="w-[18%] px-3 py-3">Preferred Date</th>
            <th className="w-[18%] px-3 py-3">Status</th>
            <th className="w-[23%] py-3 pl-3 pr-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {bookings.map((booking) => (
            <tr key={booking.id} className="hover:bg-surface">
              <td className="py-4 pl-5 pr-3 align-top">
                <p className="font-medium leading-snug break-words text-navy">
                  {booking.serviceTitle}
                </p>
                <p className="mt-1 text-xs capitalize break-words text-ash">
                  {booking.category.replace("-", " ")}
                </p>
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
              <td className="py-4 pl-3 pr-5 align-top">
                <BookingActions
                  booking={booking}
                  payingId={payingId}
                  onPayNow={onPayNow}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BookingCardList({ bookings, payingId, onPayNow }) {
  return (
    <ul className="flex flex-col gap-3 p-5 pt-4 md:hidden">
      {bookings.map((booking) => (
        <li
          key={booking.id}
          className="rounded-xl border border-line bg-white p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-medium leading-snug break-words text-navy">
                {booking.serviceTitle}
              </p>
              <p className="mt-0.5 text-xs capitalize break-words text-ash">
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
            <BookingActions
              booking={booking}
              payingId={payingId}
              onPayNow={onPayNow}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function RecentBookings({ bookings }) {
  const router = useRouter()
  const [payingId, setPayingId] = useState(null)

  // Same checkout flow as the My Bookings page: redirect to the Stripe URL
  // returned by the API, or refresh this list when the booking turns out to
  // be already paid (Pay Now then disappears).
  async function handlePayNow(booking) {
    if (payingId) return
    setPayingId(booking.id)

    try {
      const { url } = await startCheckout(booking.id)
      window.location.assign(url)
    } catch (error) {
      setPayingId(null)

      if (error instanceof ApiError && error.code === "BOOKING_ALREADY_PAID") {
        showToast("You have already paid for this booking!")
        router.refresh()
        return
      }

      showToast(
        toErrorMessage(error, "We could not start checkout. Please try again."),
        { tone: "error" }
      )
    }
  }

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
          <BookingTable
            bookings={bookings}
            payingId={payingId}
            onPayNow={handlePayNow}
          />
          <BookingCardList
            bookings={bookings}
            payingId={payingId}
            onPayNow={handlePayNow}
          />
        </>
      )}
    </section>
  )
}
