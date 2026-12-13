import { Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PaymentStatusBadge } from "@/components/dashboard/customer/StatusBadge"
import { formatCurrency, formatDate } from "@/lib/customer-dashboard"

function TransactionsTable({ payments, onViewDetails }) {
  return (
    <div className="hidden xl:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[13%] py-3 pl-5 pr-3">Transaction ID</th>
            <th className="w-[14%] px-3 py-3">Service</th>
            <th className="w-[14%] px-3 py-3">Customer</th>
            <th className="w-[11%] px-3 py-3">Technician</th>
            <th className="w-[8%] px-3 py-3">Amount</th>
            <th className="w-[8%] px-3 py-3">Currency</th>
            <th className="w-[9%] px-3 py-3">Status</th>
            <th className="w-[9%] px-3 py-3">Payment Date</th>
            <th className="w-[14%] py-3 pl-3 pr-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {payments.map((payment) => (
            <tr key={payment.id} className="hover:bg-surface">
              <td className="py-4 pl-5 pr-3 align-top">
                <span className="block font-mono text-xs break-all text-navy">
                  {payment.transactionId}
                </span>
              </td>
              <td className="px-3 py-4 align-top">
                <p className="font-medium leading-snug break-words text-navy">
                  {payment.serviceTitle}
                </p>
                <p className="mt-1 text-xs break-all text-ash">
                  {payment.bookingId}
                </p>
              </td>
              <td className="px-3 py-4 align-top">
                <p className="leading-snug break-words text-ash">
                  {payment.customerName}
                </p>
                <p className="mt-1 text-xs break-all text-ash">
                  {payment.customerEmail}
                </p>
              </td>
              <td className="px-3 py-4 align-top">
                <p className="leading-snug break-words text-ash">
                  {payment.technicianName}
                </p>
                <p className="mt-1 text-xs break-all text-ash">
                  {payment.technicianEmail}
                </p>
              </td>
              <td className="px-3 py-4 align-top font-medium whitespace-nowrap text-navy">
                {formatCurrency(payment.amount, payment.currency)}
              </td>
              <td className="px-3 py-4 align-top whitespace-nowrap text-ash">
                {payment.currency}
              </td>
              <td className="px-3 py-4 align-top">
                <PaymentStatusBadge paymentStatus={payment.paymentStatus} />
              </td>
              <td className="px-3 py-4 align-top whitespace-nowrap text-ash">
                {formatDate(payment.paidAt)}
              </td>
              <td className="py-4 pl-3 pr-5 align-top">
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => onViewDetails(payment)}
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

function TransactionsCardList({ payments, onViewDetails }) {
  return (
    <ul className="flex flex-col gap-3">
      {payments.map((payment) => (
        <li
          key={payment.id}
          className="rounded-xl border border-line bg-white p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-medium leading-snug break-words text-navy">
                {payment.serviceTitle}
              </p>
              <p className="mt-0.5 font-mono text-xs break-all text-ash">
                {payment.transactionId}
              </p>
            </div>
            <PaymentStatusBadge paymentStatus={payment.paymentStatus} />
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-ash">
            <div className="min-w-0">
              <dt className="font-medium">Customer</dt>
              <dd className="mt-0.5 break-words">{payment.customerName}</dd>
              <dd className="mt-0.5 break-all">{payment.customerEmail}</dd>
            </div>
            <div className="min-w-0">
              <dt className="font-medium">Technician</dt>
              <dd className="mt-0.5 break-words">{payment.technicianName}</dd>
              <dd className="mt-0.5 break-all">{payment.technicianEmail}</dd>
            </div>
            <div>
              <dt className="font-medium">Amount</dt>
              <dd className="mt-0.5 font-medium text-navy">
                {formatCurrency(payment.amount, payment.currency)}{" "}
                <span className="font-normal text-ash">
                  {payment.currency}
                </span>
              </dd>
            </div>
            <div>
              <dt className="font-medium">Payment Date</dt>
              <dd className="mt-0.5">{formatDate(payment.paidAt)}</dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-line pt-3">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onViewDetails(payment)}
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

export default function TransactionsList({ payments, onViewDetails }) {
  return (
    <section
      className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Transactions list"
    >
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-navy">All Transactions</h2>
        <p className="mt-0.5 text-xs text-ash">
          {payments.length} transaction{payments.length === 1 ? "" : "s"} shown
        </p>
      </div>

      <TransactionsTable payments={payments} onViewDetails={onViewDetails} />
      <div className="p-5 xl:hidden">
        <TransactionsCardList payments={payments} onViewDetails={onViewDetails} />
      </div>
    </section>
  )
}
