import Image from "next/image"
import { Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/customer/StatusBadge"
import { formatCurrency, formatDate } from "@/lib/customer-dashboard"

function BookingAmount({ booking }) {
  const hasFinal =
    booking.finalAmount !== null && booking.finalAmount !== undefined

  return (
    <span className="flex flex-col gap-0.5">
      <span className="text-xs text-ash">
        Base {formatCurrency(booking.basePrice)}
      </span>
      <span className="font-medium whitespace-nowrap text-navy">
        Final {hasFinal ? formatCurrency(booking.finalAmount) : "—"}
      </span>
    </span>
  )
}

function BookingsTable({ bookings, onViewDetails }) {
  return (
    <div className="hidden xl:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[16%] py-3 pl-5 pr-3">Service</th>
            <th className="w-[13%] px-3 py-3">Customer</th>
            <th className="w-[13%] px-3 py-3">Technician</th>
            <th className="w-[8%] px-3 py-3">Preferred Date</th>
            <th className="w-[8%] px-3 py-3">Booking Date</th>
            <th className="w-[10%] px-3 py-3">Status</th>
            <th className="w-[9%] px-3 py-3">Amount</th>
            <th className="w-[8%] px-3 py-3">Payment</th>
            <th className="w-[15%] py-3 pl-3 pr-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {bookings.map((booking) => (
            <tr key={booking.id} className="hover:bg-surface">
              <td className="py-4 pl-5 pr-3 align-top">
                <div className="flex items-start gap-3">
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-line">
                    <Image
                      src={booking.serviceImage}
                      alt={booking.serviceTitle}
                      fill
                      sizes="40px"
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
              <td className="px-3 py-4 align-top">
                <p className="leading-snug break-words text-ash">
                  {booking.customerName}
                </p>
                <p className="mt-1 text-xs break-all text-ash">
                  {booking.customerEmail}
                </p>
              </td>
              <td className="px-3 py-4 align-top">
                <p className="leading-snug break-words text-ash">
                  {booking.technicianName}
                </p>
                <p className="mt-1 text-xs break-all text-ash">
                  {booking.technicianEmail}
                </p>
              </td>
              <td className="px-3 py-4 align-top text-ash">
                {formatDate(booking.preferredDate)}
              </td>
              <td className="px-3 py-4 align-top text-ash">
                {formatDate(booking.createdAt)}
              </td>
              <td className="px-3 py-4 align-top">
                <BookingStatusBadge status={booking.status} />
              </td>
              <td className="px-3 py-4 align-top">
                <BookingAmount booking={booking} />
              </td>
              <td className="px-3 py-4 align-top">
                <PaymentStatusBadge paymentStatus={booking.paymentStatus} />
              </td>
              <td className="py-4 pl-3 pr-5 align-top">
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
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BookingsCardList({ bookings, onViewDetails }) {
  return (
    <ul className="flex flex-col gap-3">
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

          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-ash">
            <div className="min-w-0">
              <dt className="font-medium">Customer</dt>
              <dd className="mt-0.5 break-words">{booking.customerName}</dd>
              <dd className="mt-0.5 break-all">{booking.customerEmail}</dd>
            </div>
            <div className="min-w-0">
              <dt className="font-medium">Technician</dt>
              <dd className="mt-0.5 break-words">{booking.technicianName}</dd>
              <dd className="mt-0.5 break-all">{booking.technicianEmail}</dd>
            </div>
            <div>
              <dt className="font-medium">Preferred Date</dt>
              <dd className="mt-0.5">{formatDate(booking.preferredDate)}</dd>
            </div>
            <div>
              <dt className="font-medium">Booking Date</dt>
              <dd className="mt-0.5">{formatDate(booking.createdAt)}</dd>
            </div>
            <div>
              <dt className="font-medium">Amount</dt>
              <dd className="mt-0.5">
                <BookingAmount booking={booking} />
              </dd>
            </div>
            <div>
              <dt className="font-medium">Payment</dt>
              <dd className="mt-0.5">
                <PaymentStatusBadge paymentStatus={booking.paymentStatus} />
              </dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-line pt-3">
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
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function BookingsList({ bookings, onViewDetails }) {
  return (
    <section
      className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Bookings list"
    >
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-navy">All Bookings</h2>
        <p className="mt-0.5 text-xs text-ash">
          {bookings.length} booking{bookings.length === 1 ? "" : "s"} shown
        </p>
      </div>

      <BookingsTable bookings={bookings} onViewDetails={onViewDetails} />
      <div className="p-5 xl:hidden">
        <BookingsCardList bookings={bookings} onViewDetails={onViewDetails} />
      </div>
    </section>
  )
}
