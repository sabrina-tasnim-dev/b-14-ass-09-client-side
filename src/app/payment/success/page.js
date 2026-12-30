import { Suspense } from "react"
import PaymentSuccessView from "@/components/payment/PaymentSuccessView"

export const metadata = {
  title: "Payment Successful | FixMate",
  description:
    "Confirmation screen shown after completing a FixMate booking checkout.",
}

// The verified payment is looked up client-side from the `session_id` Stripe
// appends to this URL, so the view is wrapped in Suspense for useSearchParams.
export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 sm:py-16 lg:py-20">
          <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
            <div
              className="h-96 animate-pulse rounded-2xl border border-line bg-white"
              aria-busy="true"
              aria-label="Loading payment confirmation"
            />
          </div>
        </div>
      }
    >
      <PaymentSuccessView />
    </Suspense>
  )
}
