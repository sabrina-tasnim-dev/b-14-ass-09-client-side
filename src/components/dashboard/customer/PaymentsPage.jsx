"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, LayoutGrid, Receipt } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PaymentStatusBadge } from "@/components/dashboard/customer/StatusBadge"
import { formatCurrency, formatDate } from "@/lib/customer-dashboard"
import {
  getCustomerPayments,
  isAuthError,
  toErrorMessage,
} from "@/lib/payments"

function TransactionId({ transactionId }) {
  return (
    <span
      title={transactionId}
      className="inline-block max-w-36 truncate rounded-md border border-line bg-surface px-2 py-1 font-mono text-xs text-navy"
    >
      {transactionId}
    </span>
  )
}

function PaymentsTable({ payments }) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="px-5 py-3">Service</th>
            <th className="px-5 py-3">Technician</th>
            <th className="px-5 py-3">Amount</th>
            <th className="px-5 py-3">Transaction ID</th>
            <th className="px-5 py-3">Payment Date</th>
            <th className="px-5 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {payments.map((payment) => (
            <tr key={payment.id} className="hover:bg-surface">
              <td className="px-5 py-4 font-medium text-navy">
                {payment.serviceTitle}
              </td>
              <td className="px-5 py-4 text-ash">{payment.technicianName}</td>
              <td className="px-5 py-4 whitespace-nowrap font-medium text-navy">
                {formatCurrency(payment.amount, payment.currency)}
              </td>
              <td className="px-5 py-4">
                <TransactionId transactionId={payment.transactionId} />
              </td>
              <td className="px-5 py-4 whitespace-nowrap text-ash">
                {formatDate(payment.paidAt)}
              </td>
              <td className="px-5 py-4">
                <PaymentStatusBadge paymentStatus={payment.paymentStatus} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PaymentsCardList({ payments }) {
  return (
    <ul className="flex flex-col gap-3 md:hidden">
      {payments.map((payment) => (
        <li
          key={payment.id}
          className="rounded-xl border border-line bg-white p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="font-medium text-navy">{payment.serviceTitle}</p>
            <PaymentStatusBadge paymentStatus={payment.paymentStatus} />
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-ash">
            <div>
              <dt className="font-medium">Technician</dt>
              <dd className="mt-0.5">{payment.technicianName}</dd>
            </div>
            <div>
              <dt className="font-medium">Amount</dt>
              <dd className="mt-0.5 font-medium text-navy">
                {formatCurrency(payment.amount, payment.currency)}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="font-medium">Transaction ID</dt>
              <dd className="mt-0.5">
                <TransactionId transactionId={payment.transactionId} />
              </dd>
            </div>
            <div>
              <dt className="font-medium">Payment Date</dt>
              <dd className="mt-0.5">{formatDate(payment.paidAt)}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  )
}

function EmptyPayments() {
  return (
    <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
      <Receipt className="mx-auto size-10 text-ash" aria-hidden="true" />
      <h3 className="mt-4 text-base font-semibold text-navy">
        No payment history yet.
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
        Complete a repair service and your successful payments will show up
        here.
      </p>
      <Button
        type="button"
        render={<Link href="/services" />}
        nativeButton={false}
        className="mt-5 bg-teal text-white hover:bg-teal-hover"
      >
        <LayoutGrid aria-hidden="true" />
        Browse Services
      </Button>
    </div>
  )
}

function PaymentsSkeleton() {
  return (
    <section
      className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-busy="true"
      aria-label="Loading payment history"
    >
      <div className="border-b border-line px-5 py-4">
        <span className="block h-4 w-40 animate-pulse rounded bg-surface" />
        <span className="mt-2 block h-3 w-56 animate-pulse rounded bg-surface" />
      </div>
      <div className="divide-y divide-line">
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex flex-wrap gap-4 px-5 py-4">
            <span className="h-4 w-44 animate-pulse rounded bg-surface" />
            <span className="h-4 w-28 animate-pulse rounded bg-surface" />
            <span className="h-4 w-20 animate-pulse rounded bg-surface" />
            <span className="h-4 w-32 animate-pulse rounded bg-surface" />
          </div>
        ))}
      </div>
    </section>
  )
}

function PaymentsError({ error, onRetry }) {
  const signedOut = isAuthError(error)

  return (
    <div
      role="alert"
      className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
    >
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-navy">
        {signedOut
          ? "Please sign in to view your payment history"
          : "We couldn't load your payments"}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
        {signedOut
          ? "Your session has expired. Sign in again to see your FixMate payments."
          : toErrorMessage(
              error,
              "Something went wrong while fetching your payment history. Please try again."
            )}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Button
          type="button"
          onClick={onRetry}
          className="bg-teal text-white hover:bg-teal-hover"
        >
          Try Again
        </Button>
        {signedOut ? (
          <Button
            type="button"
            render={<Link href="/sign-in" />}
            nativeButton={false}
            variant="outline"
            className="border-line bg-white text-navy hover:bg-surface"
          >
            Sign In
          </Button>
        ) : null}
      </div>
    </div>
  )
}

export default function PaymentsPage() {
  const [status, setStatus] = useState("loading")
  const [payments, setPayments] = useState([])
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    getCustomerPayments()
      .then((list) => {
        if (!active) return
        setPayments(list)
        setStatus("ready")
      })
      .catch((caught) => {
        if (!active) return
        setError(caught)
        setStatus("error")
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  function handleRetry() {
    setError(null)
    setStatus("loading")
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h2 className="text-2xl font-semibold text-navy">Payment History</h2>
        <p className="mt-1.5 text-sm text-ash">
          Keep track of your completed repair service payments.
        </p>
      </header>

      {status === "loading" ? (
        <PaymentsSkeleton />
      ) : status === "error" ? (
        <PaymentsError error={error} onRetry={handleRetry} />
      ) : payments.length === 0 ? (
        <EmptyPayments />
      ) : (
        <section className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-base font-semibold text-navy">All Payments</h2>
            <p className="mt-0.5 text-xs text-ash">
              {payments.length} payment{payments.length === 1 ? "" : "s"} shown
            </p>
          </div>
          <PaymentsTable payments={payments} />
          <div className="p-5 md:hidden">
            <PaymentsCardList payments={payments} />
          </div>
        </section>
      )}
    </div>
  )
}
