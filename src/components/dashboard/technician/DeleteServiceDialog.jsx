import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export default function DeleteServiceDialog({ service, onConfirm, onClose }) {
  if (!service) return null

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent aria-label="Confirm service deletion">
        <DialogHeader>
          <DialogTitle>Delete this service?</DialogTitle>
          <DialogDescription>
            {service.title} will be removed from your listings. This is a demo
            action and does not persist any changes.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Keep Service
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onConfirm(service)}
          >
            Delete Service
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
