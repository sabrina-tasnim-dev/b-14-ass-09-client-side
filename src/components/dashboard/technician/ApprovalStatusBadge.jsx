import { approvalStatusMeta } from "@/lib/technician-dashboard"

export default function ApprovalStatusBadge({ approvalStatus }) {
  const meta = approvalStatusMeta(approvalStatus)

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
    >
      {meta.label}
    </span>
  )
}
