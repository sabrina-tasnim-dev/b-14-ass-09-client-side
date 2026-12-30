// Pure selectors for the admin "Manage Bookings" page. They take the booking
// list as an argument so the UI stays data-agnostic, while the fetch helper
// at the bottom loads the real records from the admin endpoint.

import { ApiError, apiFetch } from "@/lib/api"
import { normalizeBookingList } from "@/lib/bookings"

// Payment filter options for the Manage Bookings page, including "all".
export const PAYMENT_FILTERS = [
  { value: "all", label: "All Payments" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
]

// Summary counts for the Manage Bookings statistic cards, derived from the
// list returned by GET /api/admin/bookings.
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

// GET /api/admin/bookings — every booking on the platform, newest first,
// admin only. The page filters client-side, so no query is sent here.
export async function fetchAdminBookings() {
  const payload = await apiFetch("/api/admin/bookings")
  return normalizeBookingList(payload)
}

// 401 means the session is missing or expired, which the UI turns into a
// sign-in prompt instead of a generic failure.
export function isAuthError(error) {
  return error instanceof ApiError && error.status === 401
}

// 403 means the session is valid but the account is not an administrator.
export function isForbiddenError(error) {
  return error instanceof ApiError && error.status === 403
}

export function toErrorMessage(error, fallback) {
  if (error instanceof ApiError && error.message) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}
