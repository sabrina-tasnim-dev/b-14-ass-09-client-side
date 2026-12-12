import Link from "next/link"
import { ArrowRight, Inbox } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BookingStatusBadge } from "@/components/dashboard/customer/StatusBadge"
import { formatDate } from "@/lib/customer-dashboard"

function ViewDetailsLink() {
  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      render={<Link href="/dashboard/technician/requests" />}
      nativeButton={false}
      className="text-teal-hover hover:bg-teal-light/40 hover:text-teal-hover"
    >
      View Details
      <ArrowRight aria-hidden="true" />
    </Button>
  )
}

function RequestTable({ requests }) {
  return (
    <div className="hidden md:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[30%] py-3 pl-5 pr-3">Service</th>
            <th className="w-[22%] px-3 py-3">Customer</th>
            <th className="w-[18%] px-3 py-3">Preferred Date</th>
            <th className="w-[15%] px-3 py-3">Status</th>
            <th className="w-[15%] py-3 pl-3 pr-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {requests.map((request) => (
            <tr key={request.id} className="hover:bg-surface">
              <td className="py-4 pl-5 pr-3 align-top">
                <p className="font-medium leading-snug break-words text-navy">
                  {request.serviceTitle}
                </p>
                <p className="mt-1 text-xs capitalize break-words text-ash">
                  {request.category.replace("-", " ")}
                </p>
              </td>
              <td className="px-3 py-4 align-top break-words text-ash">
                {request.customerName}
              </td>
              <td className="px-3 py-4 align-top whitespace-nowrap text-ash">
                {formatDate(request.preferredDate)}
              </td>
              <td className="px-3 py-4 align-top">
                <BookingStatusBadge status={request.status} />
              </td>
              <td className="py-4 pl-3 pr-5 align-top">
                <ViewDetailsLink />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RequestCardList({ requests }) {
  return (
    <ul className="flex flex-col gap-3 p-5 pt-4 md:hidden">
      {requests.map((request) => (
        <li
          key={request.id}
          className="rounded-xl border border-line bg-white p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-medium leading-snug break-words text-navy">
                {request.serviceTitle}
              </p>
              <p className="mt-0.5 text-xs capitalize break-words text-ash">
                {request.category.replace("-", " ")}
              </p>
            </div>
            <BookingStatusBadge status={request.status} />
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-ash">
            <div>
              <dt className="font-medium">Customer</dt>
              <dd className="mt-0.5 break-words">{request.customerName}</dd>
            </div>
            <div>
              <dt className="font-medium">Preferred Date</dt>
              <dd className="mt-0.5">{formatDate(request.preferredDate)}</dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-line pt-3">
            <ViewDetailsLink />
          </div>
        </li>
      ))}
    </ul>
  )
}

function EmptyRequests() {
  return (
    <div className="px-6 py-10 text-center">
      <Inbox className="mx-auto size-10 text-ash" aria-hidden="true" />
      <h3 className="mt-3 text-sm font-semibold text-navy">
        No service requests yet
      </h3>
      <p className="mx-auto mt-1 max-w-xs text-xs text-ash">
        When customers book your services, their incoming requests will show up
        here.
      </p>
    </div>
  )
}

export default function RecentServiceRequests({ requests }) {
  return (
    <section
      className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Recent service requests"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-navy">
          Recent Service Requests
        </h2>
        <span className="text-xs text-ash">
          {requests.length} recent {requests.length === 1 ? "request" : "requests"}
        </span>
      </div>

      {requests.length === 0 ? (
        <EmptyRequests />
      ) : (
        <>
          <RequestTable requests={requests} />
          <RequestCardList requests={requests} />
        </>
      )}
    </section>
  )
}
