"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/useAuth"

const dashboardRoutes = {
  admin: "/dashboard/admin",
  technician: "/dashboard/technician",
  customer: "/dashboard/customer",
}

export default function DashboardRoute() {
  const router = useRouter()
  const { user, status } = useAuth()

  useEffect(() => {
    if (status === "loading") return

    if (!user) {
      router.replace("/sign-in")
      return
    }

    const destination = dashboardRoutes[user.role] ?? "/dashboard/customer"

    router.replace(destination)
    router.refresh()
  }, [status, user, router])

  if (status === "loading") {
    return (
      <div className="min-h-screen grid place-items-center">Loading...</div>
    )
  }

  return (
    <div className="min-h-screen grid place-items-center">Redirecting...</div>
  )
}
