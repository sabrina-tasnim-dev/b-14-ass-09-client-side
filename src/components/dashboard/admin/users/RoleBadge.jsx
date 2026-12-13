import { roleMeta } from "@/lib/admin-dashboard"

export default function RoleBadge({ role }) {
  const meta = roleMeta(role)

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
    >
      {meta.label}
    </span>
  )
}
