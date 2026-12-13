import DashboardShell from "@/components/dashboard/customer/DashboardShell"
import mockProfile from "@/data/mock-profile"

export const metadata = {
  title: "My Profile | FixMate",
  description: "Manage your personal information and profile details.",
}

export default function CustomerProfileLayout({ children }) {
  return (
    <DashboardShell
      user={mockProfile}
      title="Profile Settings"
      description="Manage your personal information and profile preferences."
    >
      {children}
    </DashboardShell>
  )
}
