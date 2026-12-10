"use client"

import { useEffect } from "react"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function PaymentsError({ error, retry }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h2 className="text-2xl font-semibold text-navy">Payment History</h2>
        <p className="mt-1.5 text-sm text-ash">
          Keep track of your completed repair service payments.
        </p>
      </header>

      <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
        <AlertTriangle
          className="mx-auto size-10 text-danger"
          aria-hidden="true"
        />
        <h3 className="mt-4 text-base font-semibold text-navy">
          We couldn&apos;t load your payment history
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
          Something went wrong while fetching your payments. Please try again.
        </p>
        <Button
          type="button"
          onClick={() => retry()}
          className="mt-5 bg-teal text-white hover:bg-teal-hover"
        >
          Try Again
        </Button>
      </div>
    </div>
  )
}
