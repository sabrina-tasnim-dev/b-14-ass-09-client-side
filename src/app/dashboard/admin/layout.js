import DashboardAuthGuard from "@/components/dashboard/DashboardAuthGuard"
import AdminDashboardShell from "@/components/dashboard/admin/AdminDashboardShell"

export const metadata = {
  title: "Admin Dashboard | FixMate",
  description:
    "Overview of FixMate users, service reviews, bookings and transactions.",
}

export default function AdminDashboardLayout({ children }) {
  return (
    <DashboardAuthGuard>
      <AdminDashboardShell>{children}</AdminDashboardShell>
    </DashboardAuthGuard>
  )
}
