import { Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export default function CancelBookingDialog({
  booking,
  isSubmitting = false,
  error = "",
  onConfirm,
  onClose,
}) {
  if (!booking) return null

  return (
    <Dialog
      open
      onOpenChange={(open) =>
        !open && !isSubmitting ? onClose() : undefined
      }
    >
      <DialogContent aria-label="Confirm booking cancellation">
        <DialogHeader>
          <DialogTitle>Cancel this booking?</DialogTitle>
          <DialogDescription>
            {booking.serviceTitle} on {booking.preferredDate} will be marked as
            cancelled. You can request this service again later if you change
            your mind.
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <p
            role="alert"
            className="rounded-lg bg-danger/10 px-3 py-2 text-xs leading-relaxed text-danger"
          >
            {error}
          </p>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Keep Booking
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onConfirm(booking)}
            disabled={isSubmitting}
            aria-busy={isSubmitting || undefined}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Cancelling...
              </>
            ) : (
              "Cancel Booking"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
