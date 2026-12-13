import Link from "next/link"
import { CalendarX } from "lucide-react"
import { BookingStatusBadge } from "@/components/dashboard/customer/StatusBadge"
import { formatDate } from "@/lib/customer-dashboard"

function BookingTable({ bookings }) {
  return (
    <div className="hidden md:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[30%] py-3 pl-5 pr-3">Service</th>
            <th className="w-[18%] px-3 py-3">Customer</th>
            <th className="w-[18%] px-3 py-3">Technician</th>
            <th className="w-[20%] px-3 py-3">Booking Date</th>
            <th className="w-[14%] py-3 pl-3 pr-5">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {bookings.map((booking) => (
            <tr key={booking.id} className="hover:bg-surface">
              <td className="py-3.5 pl-5 pr-3 align-top">
                <p className="font-medium leading-snug break-words text-navy">
                  {booking.serviceTitle}
                </p>
                <p className="mt-1 text-xs capitalize break-words text-ash">
                  {booking.category.replace("-", " ")}
                </p>
              </td>
              <td className="px-3 py-3.5 align-top break-words text-ash">
                {booking.customerName}
              </td>
              <td className="px-3 py-3.5 align-top break-words text-ash">
                {booking.technicianName}
              </td>
              <td className="px-3 py-3.5 align-top whitespace-nowrap text-ash">
                {formatDate(booking.preferredDate)}
              </td>
              <td className="py-3.5 pl-3 pr-5 align-top">
                <BookingStatusBadge status={booking.status} />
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
              <dt className="font-medium">Customer</dt>
              <dd className="mt-0.5 break-words">{booking.customerName}</dd>
            </div>
            <div>
              <dt className="font-medium">Technician</dt>
              <dd className="mt-0.5 break-words">{booking.technicianName}</dd>
            </div>
            <div>
              <dt className="font-medium">Booking Date</dt>
              <dd className="mt-0.5">{formatDate(booking.preferredDate)}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  )
}

function EmptyBookings() {
  return (
    <div className="px-6 py-10 text-center">
      <CalendarX className="mx-auto size-10 text-ash" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-semibold text-navy">
        No bookings yet
      </h3>
      <p className="mx-auto mt-1 max-w-xs text-xs text-ash">
        Bookings made by customers across the platform will show up here.
      </p>
    </div>
  )
}

export default function AdminRecentBookings({ bookings }) {
  return (
    <section
      className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Recent bookings"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-navy">Recent Bookings</h2>
          <p className="mt-0.5 text-xs text-ash">
            Latest bookings across the platform
          </p>
        </div>
        <Link
          href="/dashboard/admin/bookings"
          className="shrink-0 text-sm font-medium text-teal-hover underline-offset-4 transition-colors hover:text-teal hover:underline outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-teal/50"
        >
          View All Bookings
        </Link>
      </div>

      {bookings.length === 0 ? (
        <EmptyBookings />
      ) : (
        <>
          <BookingTable bookings={bookings} />
          <BookingCardList bookings={bookings} />
        </>
      )}
    </section>
  )
}
