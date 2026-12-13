import { formatCurrency } from "@/lib/customer-dashboard"
import { demoPaymentSummary } from "@/data/payment-demo"

function SummaryRow({ label, children }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-4 py-3 sm:px-5">
      <dt className="text-sm text-ash">{label}</dt>
      <dd className="text-right text-sm font-medium text-navy">{children}</dd>
    </div>
  )
}

export default function PaymentSummaryCard() {
  const {
    serviceTitle,
    technicianName,
    amount,
    currency,
    transactionReference,
    bookingReference,
    paymentDate,
  } = demoPaymentSummary

  return (
    <section
      aria-label="Demo booking and payment summary"
      className="mt-6 rounded-xl border border-line bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
        <h2 className="text-sm font-semibold text-navy">
          Booking &amp; Payment Summary
        </h2>
        <span className="rounded-full bg-orange/10 px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wide text-orange">
          Demo data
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
            title={transactionReference}
            className="inline-block max-w-40 truncate rounded-md border border-line bg-white px-2 py-1 font-mono text-xs text-navy"
          >
            {transactionReference}
          </span>
        </SummaryRow>
        <SummaryRow label="Booking reference">
          <span className="inline-block rounded-md border border-line bg-white px-2 py-1 font-mono text-xs text-navy">
            {bookingReference}
          </span>
        </SummaryRow>
        <SummaryRow label="Payment date">{paymentDate}</SummaryRow>
      </dl>

      <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-ash sm:px-5">
        All values above are sample placeholders and do not represent a real
        transaction.
      </p>
    </section>
  )
}
