import DashboardShell from "@/components/dashboard/customer/DashboardShell"
import { customer } from "@/data/customer-dashboard"

export const metadata = {
  title: "Customer Dashboard | FixMate",
  description: "Overview of your FixMate repair bookings and payments.",
}

export default function CustomerDashboardLayout({ children }) {
  return <DashboardShell customer={customer}>{children}</DashboardShell>
}
