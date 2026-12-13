"use client"

import { useState } from "react"
import { AlertTriangle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatCurrency, formatDate } from "@/lib/customer-dashboard"

const inputBaseClass =
  "h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-navy transition-colors outline-none placeholder:text-ash focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40"

const PREVIEW_NOTE =
  "This is a UI preview — no booking data is saved. In FixMate, the final amount is stored with the completed request and the customer is notified to pay."

export default function CompleteRequestDialog({ request, onConfirm, onClose }) {
  const [amount, setAmount] = useState(() =>
    request ? String(request.finalAmount ?? request.basePrice ?? "") : ""
  )
  const [error, setError] = useState("")

  if (!request) return null

  function handleSubmit(event) {
    event.preventDefault()

    const parsed = Number.parseFloat(amount)
    if (!amount.trim() || Number.isNaN(parsed) || parsed <= 0) {
      setError("Enter a valid final amount greater than 0.")
      return
    }

    onConfirm(request, parsed)
  }

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent aria-label="Mark request as completed">
        <DialogHeader>
          <DialogTitle>Mark Request as Completed</DialogTitle>
          <DialogDescription>
            {request.serviceTitle} for {request.customerName} on{" "}
            {formatDate(request.preferredDate)}.
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="complete-amount" className="text-navy">
              Final Amount
            </Label>
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ash"
                aria-hidden="true"
              >
                $
              </span>
              <Input
                id="complete-amount"
                name="finalAmount"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value)
                  setError("")
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "complete-amount-error" : undefined}
                placeholder="e.g. 45"
                className={`${inputBaseClass} pl-7`}
              />
            </div>
            <p className="text-xs text-ash">
              Base price is {formatCurrency(request.basePrice)}. Adjust it if
              extra parts or labour were needed.
            </p>
            {error ? (
              <p
                id="complete-amount-error"
                role="alert"
                className="flex items-start gap-1.5 text-xs text-danger"
              >
                <AlertTriangle
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                {error}
              </p>
            ) : null}
          </div>

          <div
            role="note"
            className="rounded-xl border border-teal/30 bg-teal/10 px-4 py-3 text-xs leading-relaxed text-teal-hover"
          >
            {PREVIEW_NOTE}
          </div>

          <DialogFooter className="mt-1">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-teal text-white hover:bg-teal-hover"
            >
              Mark Completed
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
