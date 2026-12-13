import DashboardShell from "@/components/dashboard/customer/DashboardShell"
import { admin } from "@/data/admin-dashboard"

export const metadata = {
  title: "Admin Dashboard | FixMate",
  description:
    "Overview of FixMate users, service reviews, bookings and transactions.",
}

export default function AdminDashboardLayout({ children }) {
  return (
    <DashboardShell
      user={admin}
      variant="admin"
      title="Admin Dashboard"
      description={`Welcome back, ${admin.name}. Here is the platform activity at a glance.`}
    >
      {children}
    </DashboardShell>
  )
}
