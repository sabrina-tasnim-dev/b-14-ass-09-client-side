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

export default function DeleteServiceDialog({
  service,
  isSubmitting = false,
  error = "",
  onConfirm,
  onClose,
}) {
  if (!service) return null

  return (
    <Dialog
      open
      onOpenChange={(open) =>
        !open && !isSubmitting ? onClose() : undefined
      }
    >
      <DialogContent aria-label="Confirm service deletion">
        <DialogHeader>
          <DialogTitle>Delete this service?</DialogTitle>
          <DialogDescription>
            {service.title} will be removed from your listings and customers
            will no longer be able to book it. This cannot be undone.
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
            Keep Service
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onConfirm(service)}
            disabled={isSubmitting}
            aria-busy={isSubmitting || undefined}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Deleting...
              </>
            ) : (
              "Delete Service"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
