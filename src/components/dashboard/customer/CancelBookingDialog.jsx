import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export default function CancelBookingDialog({ booking, onConfirm, onClose }) {
  if (!booking) return null

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent aria-label="Confirm booking cancellation">
        <DialogHeader>
          <DialogTitle>Cancel this booking?</DialogTitle>
          <DialogDescription>
            {booking.serviceTitle} on {booking.preferredDate} will be marked as
            cancelled. This is a demo action and does not contact the
            technician.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Keep Booking
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onConfirm(booking)}
          >
            Cancel Booking
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
