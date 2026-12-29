import { Suspense } from "react"
import CustomerBookingsPage from "@/components/dashboard/customer/BookingsPage"
import BookingsSkeleton from "@/components/dashboard/customer/BookingsSkeleton"

export const metadata = {
  title: "My Bookings | FixMate",
  description: "Manage and track all your FixMate repair service requests.",
}

export default function CustomerBookingsRoute() {
  return (
    <Suspense fallback={<BookingsSkeleton />}>
      <CustomerBookingsPage />
    </Suspense>
  )
}
