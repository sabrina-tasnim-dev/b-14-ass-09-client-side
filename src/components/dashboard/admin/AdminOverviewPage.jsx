import RecentServiceSubmissions from "@/components/dashboard/admin/RecentServiceSubmissions"
import AdminRecentBookings from "@/components/dashboard/admin/AdminRecentBookings"
import AdminQuickActions from "@/components/dashboard/admin/AdminQuickActions"
import AdminStatsCards from "@/components/dashboard/admin/AdminStatsCards"

export default function AdminOverviewPage({
  admin,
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

      <AdminStatsCards />

      <RecentServiceSubmissions services={submissions} />

      <AdminRecentBookings bookings={bookings} />

      <AdminQuickActions />
    </div>
  )
}
