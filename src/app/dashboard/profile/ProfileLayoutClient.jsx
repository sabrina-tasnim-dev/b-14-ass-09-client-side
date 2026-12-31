
"use client"

import { useAuth } from "@/hooks/useAuth"
import DashboardShell from "@/components/dashboard/customer/DashboardShell"

export default function ProfileLayoutClient({ children }) {
  const { user, status } = useAuth()

  if (status === "loading") {
    return <div className="min-h-screen grid place-items-center">Loading...</div>
  }

  if (!user) {
    return <div className="min-h-screen grid place-items-center">Please sign in.</div>
  }

  const variant = ["admin", "technician", "customer"].includes(user.role)
    ? user.role
    : "customer"

  return (
    <DashboardShell
      user={user}
      variant={variant}
      title="Profile Settings"
      description="Manage your personal information and profile preferences."
    >
      {children}
    </DashboardShell>
  )
}
