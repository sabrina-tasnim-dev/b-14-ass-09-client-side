import AdminOverviewPage from "@/components/dashboard/admin/AdminOverviewPage"

// The overview loads its statistics, recent service submissions and recent
// bookings client-side from the admin API inside AdminOverviewPage, so the
// route only owns the component.
export default function AdminDashboardRoute() {
  return <AdminOverviewPage />
}
