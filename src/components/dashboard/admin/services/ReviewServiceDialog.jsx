import { ArrowRight } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import ApprovalStatusBadge from "@/components/dashboard/technician/ApprovalStatusBadge"

// Confirmation shown before an admin approves or rejects a submitted
// service listing. Frontend-only demo: confirming updates the local state
// so the status change is visible without any persistence.
export default function ReviewServiceDialog({ review, onCancel, onConfirm }) {
  if (!review) return null

  const { service, action } = review
  const isApprove = action === "approve"
  const nextStatus = isApprove ? "approved" : "rejected"

  return (
    <Dialog open onOpenChange={(open) => (!open ? onCancel() : undefined)}>
      <DialogContent
        aria-label={isApprove ? "Confirm service approval" : "Confirm service rejection"}
      >
        <DialogHeader>
          <DialogTitle>
            {isApprove ? "Approve" : "Reject"} &quot;{service.title}&quot;?
          </DialogTitle>
          <DialogDescription>
            {isApprove
              ? "This listing will become visible to customers on FixMate. This is a demo action and does not persist any changes."
              : "This listing will be declined and stay hidden from customers. This is a demo action and does not persist any changes."}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex items-center justify-center gap-3 rounded-lg border border-line bg-surface px-4 py-4">
          <ApprovalStatusBadge approvalStatus={service.approvalStatus} />
          <ArrowRight className="size-4 shrink-0 text-ash" aria-hidden="true" />
          <ApprovalStatusBadge approvalStatus={nextStatus} />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            className={
              isApprove
                ? "bg-teal text-white hover:bg-teal-hover"
                : "bg-danger text-white hover:bg-danger/90"
            }
          >
            {isApprove ? "Confirm Approve" : "Confirm Reject"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
