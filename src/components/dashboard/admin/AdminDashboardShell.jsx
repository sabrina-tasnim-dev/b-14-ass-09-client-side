"use client"

import { useAuth } from "@/hooks/useAuth"
import DashboardShell from "@/components/dashboard/customer/DashboardShell"

// Admin dashboard chrome (sidebar + topbar) fed by the signed-in session.
// The greeting, avatar and e-mail always come from the real account instead
// of a fixture, so switching administrators updates the shell with them.
export default function AdminDashboardShell({ children }) {
  const { user, status } = useAuth()

  if (status === "loading") {
    return <div className="min-h-screen grid place-items-center">Loading...</div>
  }

  if (!user) {
    return (
      <div className="min-h-screen grid place-items-center">Please sign in.</div>
    )
  }

  return (
    <DashboardShell
      user={user}
      variant="admin"
      title="Admin Dashboard"
      description={`Welcome back, ${user.name}. Here is the platform activity at a glance.`}
    >
      {children}
    </DashboardShell>
  )
}
