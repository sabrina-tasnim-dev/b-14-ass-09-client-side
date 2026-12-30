import { formatCurrency, formatDate } from "@/lib/customer-dashboard"

function SummaryRow({ label, children }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-4 py-3 sm:px-5">
      <dt className="text-sm text-ash">{label}</dt>
      <dd className="text-right text-sm font-medium text-navy">{children}</dd>
    </div>
  )
}

// Renders the payment the API verified for the Stripe checkout session
// (src/lib/payments.js). Every value comes from the stored payment record.
export default function PaymentSummaryCard({ payment }) {
  const {
    serviceTitle,
    technicianName,
    amount,
    currency,
    transactionId,
    bookingId,
    checkoutSessionId,
    paidAt,
  } = payment

  return (
    <section
      aria-label="Booking and payment summary"
      className="mt-6 rounded-xl border border-line bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
        <h2 className="text-sm font-semibold text-navy">
          Booking &amp; Payment Summary
        </h2>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wide text-emerald-700">
          Verified
        </span>
      </div>

      <dl className="divide-y divide-line">
        <SummaryRow label="Service">{serviceTitle}</SummaryRow>
        <SummaryRow label="Technician">{technicianName}</SummaryRow>
        <SummaryRow label="Amount">
          {formatCurrency(amount, currency)}
        </SummaryRow>
        <SummaryRow label="Transaction reference">
          <span
            title={transactionId}
            className="inline-block max-w-40 truncate rounded-md border border-line bg-white px-2 py-1 font-mono text-xs text-navy"
          >
            {transactionId}
          </span>
        </SummaryRow>
        <SummaryRow label="Booking reference">
          <span
            title={bookingId}
            className="inline-block max-w-40 truncate rounded-md border border-line bg-white px-2 py-1 font-mono text-xs text-navy"
          >
            {bookingId}
          </span>
        </SummaryRow>
        <SummaryRow label="Payment date">{formatDate(paidAt)}</SummaryRow>
      </dl>

      <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-ash sm:px-5">
        Confirmed by Stripe for checkout session{" "}
        <span className="font-mono break-all">{checkoutSessionId}</span>.
      </p>
    </section>
  )
}
