import Image from "next/image"
import { CheckCircle2, Eye, Play, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BookingStatusBadge } from "@/components/dashboard/customer/StatusBadge"
import { formatCurrency, formatDate } from "@/lib/customer-dashboard"
import { getRequestActions } from "@/lib/service-requests"

function RequestAmount({ request }) {
  const hasFinal =
    request.finalAmount !== null && request.finalAmount !== undefined

  return (
    <span className="flex flex-col">
      <span className="font-medium text-navy">
        {hasFinal ? formatCurrency(request.finalAmount) : "—"}
      </span>
      <span className="text-xs text-ash">
        base {formatCurrency(request.basePrice)}
      </span>
    </span>
  )
}

function RequestActions({
  request,
  busyId = null,
  onViewDetails,
  onAccept,
  onReject,
  onStartWork,
  onComplete,
}) {
  const actions = getRequestActions(request.status)
  // The row's decision is in flight: block the other buttons so a second
  // click cannot race the first one to the API.
  const decisionBusy = busyId === request.id

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={() => onViewDetails(request)}
        className="text-teal-hover hover:bg-teal-light/40 hover:text-teal-hover"
      >
        <Eye aria-hidden="true" />
        View Details
      </Button>

      {actions.includes("accept") ? (
        <Button
          type="button"
          size="xs"
          onClick={() => onAccept(request)}
          disabled={decisionBusy}
          aria-busy={decisionBusy || undefined}
          className="bg-teal text-white hover:bg-teal-hover"
        >
          <CheckCircle2 aria-hidden="true" />
          Accept
        </Button>
      ) : null}

      {actions.includes("reject") ? (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => onReject(request)}
          disabled={decisionBusy}
          aria-busy={decisionBusy || undefined}
          className="text-danger hover:bg-danger/10 hover:text-danger"
        >
          <XCircle aria-hidden="true" />
          Reject
        </Button>
      ) : null}

      {actions.includes("start") ? (
        <Button
          type="button"
          size="xs"
          onClick={() => onStartWork(request)}
          disabled={decisionBusy}
          aria-busy={decisionBusy || undefined}
          className="bg-navy text-white hover:bg-navy-dark"
        >
          <Play aria-hidden="true" />
          Start Work
        </Button>
      ) : null}

      {actions.includes("complete") ? (
        <Button
          type="button"
          size="xs"
          onClick={() => onComplete(request)}
          disabled={decisionBusy}
          aria-busy={decisionBusy || undefined}
          className="bg-teal text-white hover:bg-teal-hover"
        >
          <CheckCircle2 aria-hidden="true" />
          Mark Completed
        </Button>
      ) : null}
    </div>
  )
}

function RequestsTable({ requests, busyId, onViewDetails, onAccept, onReject, onStartWork, onComplete }) {
  return (
    <div className="hidden md:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[24%] py-3 pl-5 pr-3">Service</th>
            <th className="w-[16%] px-3 py-3">Customer</th>
            <th className="w-[16%] px-3 py-3">Date &amp; Address</th>
            <th className="w-[11%] px-3 py-3">Amount</th>
            <th className="w-[15%] px-3 py-3">Status</th>
            <th className="w-[18%] py-3 pl-3 pr-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {requests.map((request) => (
            <tr key={request.id} className="hover:bg-surface">
              <td className="py-4 pl-5 pr-3 align-top">
                <div className="flex items-start gap-3">
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-line">
                    <Image
                      src={request.serviceImage}
                      alt={request.serviceTitle}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium leading-snug break-words text-navy">
                      {request.serviceTitle}
                    </p>
                    <p className="mt-1 text-xs capitalize break-words text-ash">
                      {request.category.replace("-", " ")}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed break-words text-ash">
                      {request.problemDescription}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-3 py-4 align-top">
                <p className="break-words font-medium text-navy">
                  {request.customerName}
                </p>
                <p className="mt-1 break-all text-xs text-ash">
                  {request.customerEmail}
                </p>
                <p className="mt-1 break-words text-xs text-ash">
                  {request.customerPhone}
                </p>
              </td>
              <td className="px-3 py-4 align-top">
                <p className="whitespace-nowrap text-ash">
                  {formatDate(request.preferredDate)}
                </p>
                <p className="mt-1.5 break-words text-xs leading-relaxed text-ash">
                  {request.address}
                </p>
              </td>
              <td className="px-3 py-4 align-top">
                <RequestAmount request={request} />
              </td>
              <td className="px-3 py-4 align-top">
                <BookingStatusBadge status={request.status} />
              </td>
              <td className="py-4 pl-3 pr-5 align-top">
                <RequestActions
                  request={request}
                  busyId={busyId}
                  onViewDetails={onViewDetails}
                  onAccept={onAccept}
                  onReject={onReject}
                  onStartWork={onStartWork}
                  onComplete={onComplete}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RequestCardList({ requests, busyId, onViewDetails, onAccept, onReject, onStartWork, onComplete }) {
  return (
    <ul className="flex flex-col gap-3 md:hidden">
      {requests.map((request) => (
        <li
          key={request.id}
          className="rounded-xl border border-line bg-white p-4"
        >
          <div className="flex items-start gap-3">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-line">
              <Image
                src={request.serviceImage}
                alt={request.serviceTitle}
                fill
                sizes="48px"
                className="object-cover"
              />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 flex-1 font-medium leading-snug break-words text-navy">
                  {request.serviceTitle}
                </p>
                <BookingStatusBadge status={request.status} />
              </div>
              <p className="mt-0.5 text-xs capitalize break-words text-ash">
                {request.category.replace("-", " ")}
              </p>
            </div>
          </div>

          <div className="mt-3">
            <p className="break-words text-sm font-medium text-navy">
              {request.customerName}
            </p>
            <p className="mt-1 break-all text-xs text-ash">
              {request.customerEmail}
            </p>
            <p className="mt-0.5 break-words text-xs text-ash">
              {request.customerPhone}
            </p>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-ash">
            <div>
              <dt className="font-medium">Preferred Date</dt>
              <dd className="mt-0.5">{formatDate(request.preferredDate)}</dd>
            </div>
            <div>
              <dt className="font-medium">Amount</dt>
              <dd className="mt-0.5">
                <RequestAmount request={request} />
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="font-medium">Address</dt>
              <dd className="mt-0.5 break-words">{request.address}</dd>
            </div>
            <div className="col-span-2">
              <dt className="font-medium">Problem</dt>
              <dd className="mt-0.5 break-words">
                {request.problemDescription}
              </dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-line pt-3">
            <RequestActions
              request={request}
              busyId={busyId}
              onViewDetails={onViewDetails}
              onAccept={onAccept}
              onReject={onReject}
              onStartWork={onStartWork}
              onComplete={onComplete}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function ServiceRequestsList({
  requests,
  busyId = null,
  onViewDetails,
  onAccept,
  onReject,
  onStartWork,
  onComplete,
}) {
  const actionProps = {
    busyId,
    onViewDetails,
    onAccept,
    onReject,
    onStartWork,
    onComplete,
  }

  return (
    <section className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-navy">All Requests</h2>
        <p className="mt-0.5 text-xs text-ash">
          {requests.length} request{requests.length === 1 ? "" : "s"} shown
        </p>
      </div>
      <RequestsTable requests={requests} {...actionProps} />
      <div className="p-5 md:hidden">
        <RequestCardList requests={requests} {...actionProps} />
      </div>
    </section>
  )
}
