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

export default function ChangeRoleDialog({ change, onCancel, onConfirm }) {
  if (!change) return null

  const { user, nextRole } = change

  return (
    <Dialog open onOpenChange={(open) => (!open ? onCancel() : undefined)}>
      <DialogContent aria-label="Confirm role change">
        <DialogHeader>
          <DialogTitle>Change {user.name}&apos;s role?</DialogTitle>
          <DialogDescription>
            {user.name} will switch from {roleMeta(user.role).label} to{" "}
            {roleMeta(nextRole).label}. This is a demo action and does not
            persist any changes.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex items-center justify-center gap-3 rounded-lg border border-line bg-surface px-4 py-4">
          <RoleBadge role={user.role} />
          <ArrowRight className="size-4 shrink-0 text-ash" aria-hidden="true" />
          <RoleBadge role={nextRole} />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            className="bg-teal text-white hover:bg-teal-hover"
          >
            Confirm Change
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
