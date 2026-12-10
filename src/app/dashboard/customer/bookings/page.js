import { Suspense } from "react"
import CustomerBookingsPage from "@/components/dashboard/BookingsPage"
import BookingsSkeleton from "@/components/dashboard/BookingsSkeleton"
import { bookings } from "@/data/customer-dashboard"

export const metadata = {
  title: "My Bookings | FixMate",
  description: "Manage and track all your FixMate repair service requests.",
}

export default function CustomerBookingsRoute() {
  return (
    <Suspense fallback={<BookingsSkeleton />}>
      <CustomerBookingsPage bookings={bookings} />
    </Suspense>
  )
}
