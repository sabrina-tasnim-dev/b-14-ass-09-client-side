export const BOOKING_STATUS_ORDER = [
  "requested",
  "accepted",
  "in-progress",
  "completed",
  "rejected",
  "cancelled",
];

export const BOOKING_STATUS_FILTERS = [
  { value: "all", label: "All Bookings" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export const BOOKING_SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
];

const ACTIVE_STATUSES = ["requested", "accepted", "in-progress"];

const BOOKING_STATUS_META = {
  requested: { label: "Requested", badge: "bg-orange/10 text-orange" },
  accepted: { label: "Accepted", badge: "bg-teal-light text-teal-hover" },
  "in-progress": { label: "In Progress", badge: "bg-navy/10 text-navy" },
  completed: { label: "Completed", badge: "bg-emerald-100 text-emerald-700" },
  rejected: { label: "Rejected", badge: "bg-danger/10 text-danger" },
  cancelled: { label: "Cancelled", badge: "bg-muted text-muted-foreground" },
};

const PAYMENT_STATUS_META = {
  paid: { label: "Paid", badge: "bg-emerald-100 text-emerald-700" },
  unpaid: { label: "Unpaid", badge: "bg-amber-100 text-amber-700" },
  failed: { label: "Failed", badge: "bg-danger/10 text-danger" },
};

export function bookingStatusMeta(status) {
  return (
    BOOKING_STATUS_META[status] ?? {
      label: status,
      badge: "bg-muted text-muted-foreground",
    }
  );
}

export function paymentStatusMeta(paymentStatus) {
  return (
    PAYMENT_STATUS_META[paymentStatus] ?? {
      label: paymentStatus,
      badge: "bg-muted text-muted-foreground",
    }
  );
}

export function canCancelBooking(booking) {
  return booking.status === "requested";
}

export function canPayBooking(booking) {
  return booking.status === "completed" && booking.paymentStatus === "unpaid";
}

export function formatCurrency(amount, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Accepts a bare "YYYY-MM-DD" (preferred dates, mock data) as well as the
// full ISO timestamps the API stores for createdAt and paidAt.
export function formatDate(value) {
  if (!value) return "—";

  const date =
    value instanceof Date
      ? value
      : typeof value === "string" && value.includes("T")
        ? new Date(value)
        : new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Pure filter step for the My Bookings page: status pill + free-text search
// over service title and technician name.
export function filterBookings(customerBookings, { status = "all", query = "" }) {
  const search = query.trim().toLowerCase();

  return customerBookings.filter((booking) => {
    if (status !== "all" && booking.status !== status) return false;
    if (
      search &&
      !`${booking.serviceTitle} ${booking.technicianName}`
        .toLowerCase()
        .includes(search)
    ) {
      return false;
    }
    return true;
  });
}

// Pure sort step: by preferred date, "newest" (default) or "oldest" first.
export function sortBookings(customerBookings, sort = "newest") {
  const sorted = [...customerBookings].sort((a, b) =>
    a.preferredDate.localeCompare(b.preferredDate)
  );
  return sort === "oldest" ? sorted : sorted.reverse();
}

export function getBookingsSummary(customerBookings) {
  return {
    total: customerBookings.length,
    active: customerBookings.filter((booking) =>
      ACTIVE_STATUSES.includes(booking.status)
    ).length,
    completed: customerBookings.filter(
      (booking) => booking.status === "completed"
    ).length,
    cancelled: customerBookings.filter(
      (booking) => booking.status === "cancelled"
    ).length,
  };
}

// Overview statistics derived from the mock records so the cards always match
// the data. TODO: Replace with API-computed values once the backend exists.
export function getCustomerStats(customerBookings, customerPayments) {
  const summary = getBookingsSummary(customerBookings);
  return {
    totalBookings: summary.total,
    activeRequests: summary.active,
    completedJobs: summary.completed,
    totalPayments: customerPayments
      .filter((payment) => payment.paymentStatus === "paid")
      .reduce((sum, payment) => sum + payment.amount, 0),
  };
}

// Pure selector for the Payment History page: only successful payments that
// belong to the logged-in customer, newest first. TODO: Replace with the
// Express API response once the backend exists.
export function getCustomerPayments(allPayments, customer) {
  return allPayments
    .filter(
      (payment) =>
        payment.paymentStatus === "paid" &&
        payment.customerEmail === customer.email
    )
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt));
}

export function getBookingStatusCounts(customerBookings) {
  return BOOKING_STATUS_ORDER.map((status) => ({
    status,
    label: bookingStatusMeta(status).label,
    count: customerBookings.filter((booking) => booking.status === status)
      .length,
  })).filter((entry) => entry.count > 0);
}
