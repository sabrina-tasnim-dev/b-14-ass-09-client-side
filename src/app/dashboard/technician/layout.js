import DashboardAuthGuard from "@/components/dashboard/DashboardAuthGuard"
import TechnicianDashboardShell from "@/components/dashboard/technician/TechnicianDashboardShell"

export const metadata = {
  title: "Technician Dashboard | FixMate",
  description: "Overview of your FixMate services and repair requests.",
}

export default function TechnicianDashboardLayout({ children }) {
  return (
    <DashboardAuthGuard>
      <TechnicianDashboardShell>{children}</TechnicianDashboardShell>
    </DashboardAuthGuard>
  )
}
