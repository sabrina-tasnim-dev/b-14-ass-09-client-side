// Pure selectors for the admin "Manage Bookings" page. They take the mock
// collection as an argument so the UI stays data-agnostic and each call can
// later be swapped for an API response without touching the components.

// Payment filter options for the Manage Bookings page, including "all".
export const PAYMENT_FILTERS = [
  { value: "all", label: "All Payments" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
]

// Summary counts for the Manage Bookings statistic cards.
// TODO: Replace with API-computed values once the backend exists.
export function getBookingStats(bookingList) {
  return {
    total: bookingList.length,
    requested: bookingList.filter((booking) => booking.status === "requested")
      .length,
    inProgress: bookingList.filter(
      (booking) => booking.status === "in-progress"
    ).length,
    completed: bookingList.filter((booking) => booking.status === "completed")
      .length,
    cancelled: bookingList.filter((booking) => booking.status === "cancelled")
      .length,
  }
}

// Pure filter step for the Manage Bookings page: free-text search over the
// service title, customer name and technician name plus the booking status
// and payment status selects.
export function filterAdminBookings(
  bookingList,
  { q, status = "all", payment = "all" }
) {
  const query = q.trim().toLowerCase()

  return bookingList.filter((booking) => {
    if (status !== "all" && booking.status !== status) return false
    if (payment !== "all" && booking.paymentStatus !== payment) return false
    if (query) {
      const text = `${booking.serviceTitle} ${booking.customerName} ${booking.technicianName}`.toLowerCase()
      if (!text.includes(query)) return false
    }
    return true
  })
}
