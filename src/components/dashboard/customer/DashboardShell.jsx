"use client"

import { useState } from "react"
import DashboardSidebar from "@/components/dashboard/customer/DashboardSidebar"
import DashboardTopbar from "@/components/dashboard/customer/DashboardTopbar"

export default function DashboardShell({
  user,
  variant = "customer",
  title,
  description,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-surface">
      <DashboardSidebar
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        variant={variant}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <DashboardTopbar
          user={user}
          title={title}
          description={description}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
