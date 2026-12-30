"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  AlertTriangle,
  CircleCheckBig,
  Clock,
  History,
  LayoutDashboard,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import PaymentResultPage from "@/components/payment/PaymentResultPage"
import PaymentSummaryCard from "@/components/payment/PaymentSummaryCard"
import {
  findVerifiedPayment,
  isAuthError,
  toErrorMessage,
} from "@/lib/payments"

const actions = [
  {
    href: "/dashboard/customer",
    label: "Back to Customer Dashboard",
    Icon: LayoutDashboard,
    variant: "default",
  },
  {
    href: "/dashboard/customer/payments",
    label: "View Payment History",
    Icon: History,
    variant: "outline",
  },
]

function StateCard({ children }) {
  return (
    <div className="mt-6 rounded-xl border border-line bg-surface px-4 py-6 text-center">
      {children}
    </div>
  )
}

// Reads the Stripe session id from the success URL and shows the payment the
// backend already verified for it (GET /api/payments only lists payments the
// Stripe webhook has settled). Nothing here writes to the API: a booking is
// only ever marked as paid by the webhook.
export default function PaymentSuccessView() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id") ?? ""

  const [status, setStatus] = useState("loading")
  const [payment, setPayment] = useState(null)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!sessionId) return

    let active = true

    findVerifiedPayment(sessionId)
      .then((found) => {
        if (!active) return
        setPayment(found)
        setStatus(found ? "ready" : "unverified")
      })
      .catch((caught) => {
        if (!active) return
        setError(caught)
        setStatus("error")
      })

    return () => {
      active = false
    }
  }, [sessionId, reloadKey])

  function handleRetry() {
    setError(null)
    setPayment(null)
    setStatus("loading")
    setReloadKey((key) => key + 1)
  }

  // No session id means there is nothing to look up; show the failure state
  // directly instead of waiting on a request that can never run.
  if (!sessionId) {
    return (
      <PaymentResultPage
        tone="cancel"
        Icon={AlertTriangle}
        eyebrow="Payment Confirmation"
        title="We couldn't verify this payment"
        description="This page is missing the Stripe session id, so there is no checkout to look up."
        actions={actions}
        disclaimer={null}
      />
    )
  }

  if (status === "loading") {
    return (
      <PaymentResultPage
        tone="cancel"
        Icon={Clock}
        eyebrow="Payment Confirmation"
        title="Confirming your payment"
        description="One moment while we look up this checkout session."
        actions={actions}
        disclaimer={null}
      >
        <StateCard>
          <p
            role="status"
            aria-live="polite"
            className="text-sm leading-relaxed text-ash"
          >
            Verifying your payment with Stripe…
          </p>
        </StateCard>
      </PaymentResultPage>
    )
  }

  if (status === "unverified") {
    return (
      <PaymentResultPage
        tone="cancel"
        Icon={Clock}
        eyebrow="Payment Confirmation"
        title="Payment confirmation pending"
        description="Stripe is still confirming this checkout. This usually only takes a few seconds."
        note="We never mark a booking as paid from this page — the confirmation comes from Stripe."
        actions={actions}
        disclaimer={null}
      >
        <StateCard>
          <p className="text-sm leading-relaxed text-ash">
            Your payment has not appeared yet. Please wait a moment and check
            again.
          </p>
          <Button
            type="button"
            onClick={handleRetry}
            className="mt-4 bg-teal text-white hover:bg-teal-hover"
          >
            Check Again
          </Button>
        </StateCard>
      </PaymentResultPage>
    )
  }

  if (status === "error") {
    const signedOut = isAuthError(error)

    return (
      <PaymentResultPage
        tone="cancel"
        Icon={AlertTriangle}
        eyebrow="Payment Confirmation"
        title={
          signedOut
            ? "Please sign in to view this payment"
            : "We couldn't verify this payment"
        }
        description={
          signedOut
            ? "Your session has expired. Sign in again to see your confirmed payment."
            : toErrorMessage(
                error,
                "Something went wrong while looking up this checkout session."
              )
        }
        actions={actions}
        disclaimer={null}
      >
        <StateCard>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              onClick={handleRetry}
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
        </StateCard>
      </PaymentResultPage>
    )
  }

  return (
    <PaymentResultPage
      tone="success"
      Icon={CircleCheckBig}
      eyebrow="Payment Confirmation"
      title="Payment Successful"
      description="Your booking payment has been confirmed. Review the summary below, then head back to your dashboard."
      actions={actions}
      disclaimer={null}
    >
      <PaymentSummaryCard payment={payment} />
    </PaymentResultPage>
  )
}
