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
import RoleBadge from "@/components/dashboard/admin/users/RoleBadge"
import { roleMeta } from "@/lib/admin-dashboard"

export default function ChangeRoleDialog({
  change,
  isSubmitting = false,
  error = "",
  onCancel,
  onConfirm,
}) {
  if (!change) return null

  const { user, nextRole } = change

  return (
    <Dialog open onOpenChange={(open) => (!open ? onCancel() : undefined)}>
      <DialogContent aria-label="Confirm role change">
        <DialogHeader>
          <DialogTitle>Change {user.name}&apos;s role?</DialogTitle>
          <DialogDescription>
            {user.name} will switch from {roleMeta(user.role).label} to{" "}
            {roleMeta(nextRole).label}. The change is saved to their account
            right away.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex items-center justify-center gap-3 rounded-lg border border-line bg-surface px-4 py-4">
          <RoleBadge role={user.role} />
          <ArrowRight className="size-4 shrink-0 text-ash" aria-hidden="true" />
          <RoleBadge role={nextRole} />
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="bg-teal text-white hover:bg-teal-hover"
          >
            {isSubmitting ? "Saving..." : "Confirm Change"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
