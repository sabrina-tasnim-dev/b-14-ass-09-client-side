import { ClipboardList, Users, Wrench } from "lucide-react"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import RecentServiceSubmissions from "@/components/dashboard/admin/RecentServiceSubmissions"
import AdminRecentBookings from "@/components/dashboard/admin/AdminRecentBookings"
import AdminQuickActions from "@/components/dashboard/admin/AdminQuickActions"

const statCards = [
  {
    key: "totalUsers",
    label: "Total Users",
    icon: Users,
    iconClass: "bg-navy/10 text-navy",
    description: "Customer and technician accounts on FixMate",
  },
  {
    key: "totalTechnicians",
    label: "Total Technicians",
    icon: Wrench,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Technicians offering services on the platform",
  },
  {
    key: "pendingServices",
    label: "Pending Services",
    icon: ClipboardList,
    iconClass: "bg-orange/10 text-orange",
    description: "Listings waiting for your approval",
  },
]

export default function AdminOverviewPage({
  admin,
  stats,
  submissions,
  bookings,
}) {
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="text-2xl font-semibold text-navy">Admin Dashboard</h2>
        <p className="mt-1.5 text-sm text-ash">
          Welcome back, {admin.name}. Here is what is happening across FixMate
          right now.
        </p>
        <p className="mt-1 text-sm text-ash">
          Review new service submissions, manage user accounts and keep the
          platform&apos;s bookings and transactions running smoothly.
        </p>
      </section>

      <StatsCards
        stats={stats}
        cards={statCards}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        ariaLabel="Platform statistics"
      />

      <RecentServiceSubmissions services={submissions} />

      <AdminRecentBookings bookings={bookings} />

      <AdminQuickActions />
    </div>
  )
}
