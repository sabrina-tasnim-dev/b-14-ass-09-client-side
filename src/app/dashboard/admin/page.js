import AdminOverviewPage from "@/components/dashboard/admin/AdminOverviewPage"
import { admin, services } from "@/data/admin-dashboard"
import { users } from "@/data/admin-users"
import { bookings } from "@/data/customer-dashboard"
import { serviceRequests } from "@/data/technician-dashboard"
import {
  getAdminStats,
  getRecentBookings,
  getRecentServiceSubmissions,
} from "@/lib/admin-dashboard"

const RECENT_LIMIT = 5

export default function AdminDashboardRoute() {
  const stats = getAdminStats(users, services)
  const submissions = getRecentServiceSubmissions(services, RECENT_LIMIT)
  const recentBookings = getRecentBookings(
    [...bookings, ...serviceRequests],
    RECENT_LIMIT
  )

  return (
    <AdminOverviewPage
      admin={admin}
      stats={stats}
      submissions={submissions}
      bookings={recentBookings}
    />
  )
}
