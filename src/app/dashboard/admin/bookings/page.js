import AdminBookingsPage from "@/components/dashboard/admin/bookings/AdminBookingsPage"
import adminBookings from "@/data/admin-bookings"

export const metadata = {
  title: "Manage Bookings | FixMate",
  description:
    "Monitor every booking made across the FixMate platform, with statuses and payment states at a glance.",
}

export default function AdminBookingsRoute() {
  return <AdminBookingsPage bookings={adminBookings} />
}
