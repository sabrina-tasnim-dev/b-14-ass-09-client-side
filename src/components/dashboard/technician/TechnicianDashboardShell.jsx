"use client"

import Link from "next/link"
import { useAuth } from "@/hooks/useAuth"
import DashboardShell from "@/components/dashboard/customer/DashboardShell"

// Technician dashboard chrome (sidebar + topbar) fed by the signed-in session.
// The greeting, avatar, name and email come from the real account instead of
// a fixture, and refresh automatically when profile updates fire.
export default function TechnicianDashboardShell({ children }) {
  const { user, status } = useAuth()

  if (status === "loading") {
    return <div className="min-h-screen grid place-items-center">Loading...</div>
  }

  if (!user) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="text-center">
          <p className="text-sm text-navy">Please sign in.</p>
          <Link
            href="/sign-in"
            className="mt-2 inline-block text-sm font-medium text-teal hover:text-teal-hover"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <DashboardShell
      user={user}
      variant="technician"
      title="Technician Dashboard"
      description={`Welcome back, ${user.name}. Here is your service activity at a glance.`}
    >
      {children}
    </DashboardShell>
  )
}
