import StatsCards from "@/components/dashboard/customer/StatsCards"
import RecentBookings from "@/components/dashboard/customer/RecentBookings"
import BookingStatusOverview from "@/components/dashboard/customer/BookingStatusOverview"
import QuickActions from "@/components/dashboard/customer/QuickActions"
import { bookings, customer, payments } from "@/data/customer-dashboard"
import {
  getBookingStatusCounts,
  getCustomerStats,
} from "@/lib/customer-dashboard"

const RECENT_BOOKINGS_LIMIT = 5

export default function CustomerDashboardOverviewPage() {
  const stats = getCustomerStats(bookings, payments)
  const statusCounts = getBookingStatusCounts(bookings)
  const recentBookings = [...bookings]
    .sort((a, b) => b.preferredDate.localeCompare(a.preferredDate))
    .slice(0, RECENT_BOOKINGS_LIMIT)

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="text-2xl font-semibold text-navy">
          Welcome back, {customer.name}!
        </h2>
        <p className="mt-1.5 text-sm text-ash">
          Here&apos;s an overview of your repair requests and recent activity.
        </p>
      </section>

      <StatsCards stats={stats} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentBookings bookings={recentBookings} />
        </div>
        <BookingStatusOverview
          statusCounts={statusCounts}
          total={stats.totalBookings}
        />
      </div>

      <QuickActions />
    </div>
  )
}
