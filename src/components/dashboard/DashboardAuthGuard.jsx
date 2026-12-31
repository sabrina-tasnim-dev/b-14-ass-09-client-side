"use client"

import { useAuth } from "@/hooks/useAuth"

export default function DashboardAuthGuard({ children }) {
  const { user, status } = useAuth()

  if (status === "loading") {
    return <div className="min-h-screen grid place-items-center">Loading...</div>
  }

  if (!user) {
    return (
      <div className="min-h-screen grid place-items-center">Please sign in.</div>
    )
  }

  return <>{children}</>
}
