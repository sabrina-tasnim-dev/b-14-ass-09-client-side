import DashboardShell from "@/components/dashboard/customer/DashboardShell"
import { technician } from "@/data/technician-dashboard"

export const metadata = {
  title: "Technician Dashboard | FixMate",
  description: "Overview of your FixMate services and repair requests.",
}

export default function TechnicianDashboardLayout({ children }) {
  return (
    <DashboardShell
      user={technician}
      variant="technician"
      title="Technician Dashboard"
      description={`Welcome back, ${technician.name}. Here is your service activity at a glance.`}
    >
      {children}
    </DashboardShell>
  )
}
