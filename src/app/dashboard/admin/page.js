import AdminOverviewPage from "@/components/dashboard/admin/AdminOverviewPage"
import { admin, services } from "@/data/admin-dashboard"
import { bookings } from "@/data/customer-dashboard"
import { serviceRequests } from "@/data/technician-dashboard"
import {
  getRecentBookings,
  getRecentServiceSubmissions,
} from "@/lib/admin-dashboard"

const RECENT_LIMIT = 5

// Platform statistics are fetched client-side from GET /api/admin/stats by
// AdminStatsCards; the lists below still come from the local fixtures.
export default function AdminDashboardRoute() {
  const submissions = getRecentServiceSubmissions(services, RECENT_LIMIT)
  const recentBookings = getRecentBookings(
    [...bookings, ...serviceRequests],
    RECENT_LIMIT
  )

  return (
    <AdminOverviewPage
      admin={admin}
      submissions={submissions}
      bookings={recentBookings}
    />
  )
}
