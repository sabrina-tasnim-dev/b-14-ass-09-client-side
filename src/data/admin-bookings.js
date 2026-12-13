// TEMPORARY MOCK DATA — Admin "Manage Bookings" page.
//
// The full `bookings` collection the admin monitors. It reuses the shared
// booking mocks (the customer dashboard's bookings and the technician's
// incoming service requests, the same sources the admin overview reads)
// and adds the booking date (`createdAt`) each record needs for the table.
// Replace the whole file with an API request later without touching the
// UI components.

import { bookings as customerBookings } from "@/data/customer-dashboard"
import { serviceRequests } from "@/data/technician-dashboard"

// Booking date for every mock booking. In the backend this field comes
// straight from the `bookings` document, so the lookup only exists while
// the data is mocked.
const BOOKING_DATES = {
  "bk-1001": "2026-12-01",
  "bk-1002": "2026-11-28",
  "bk-1003": "2026-11-25",
  "bk-1004": "2026-11-18",
  "bk-1005": "2026-11-06",
  "bk-1006": "2026-10-22",
  "bk-1007": "2026-11-04",
  "bk-1008": "2026-10-16",
  "bk-1009": "2026-12-06",
  "bk-1010": "2026-10-29",
  "bk-1011": "2026-12-04",
  "bk-1012": "2026-12-02",
  "bk-1013": "2026-11-28",
  "bk-1014": "2026-11-24",
  "bk-1015": "2026-11-18",
  "bk-1016": "2026-11-12",
  "bk-1017": "2026-12-05",
  "bk-1018": "2026-11-30",
  "bk-1019": "2026-11-27",
  "bk-1020": "2026-11-16",
}

const baseBookings = [...customerBookings, ...serviceRequests]

// Full collection, deduplicated by id and newest booking first.
const seenBookingIds = new Set()
const adminBookings = baseBookings
  .filter((booking) => {
    if (seenBookingIds.has(booking.id)) return false
    seenBookingIds.add(booking.id)
    return true
  })
  .map((booking) => ({
    ...booking,
    createdAt: BOOKING_DATES[booking.id] ?? booking.preferredDate,
  }))
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

export default adminBookings
