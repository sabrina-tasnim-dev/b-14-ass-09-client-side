import AdminBookingsPage from "@/components/dashboard/admin/bookings/AdminBookingsPage"

export const metadata = {
  title: "Manage Bookings | FixMate",
  description:
    "Monitor every booking made across the FixMate platform, with statuses and payment states at a glance.",
}

// The booking list is fetched client-side from GET /api/admin/bookings by
// AdminBookingsPage, so the page only owns its metadata and shell.
export default function AdminBookingsRoute() {
  return <AdminBookingsPage />
}
