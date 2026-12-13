// Pure selectors for the technician Service Requests page. They take the
// `bookings` collection mock as an argument so the UI stays data-agnostic and
// each call can later be swapped for an API response without touching the
// components.

export const REQUEST_STATUS_FILTERS = [
  { value: "all", label: "All Requests" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

// Summary cards shown under the page header. Cancelled is intentionally left
// out of the cards but stays available as a filter.
const SUMMARY_KEYS = {
  requested: "requested",
  accepted: "accepted",
  "in-progress": "inProgress",
  completed: "completed",
  rejected: "rejected",
};

// Header + summary card counts derived from the mock records so the numbers
// always match the list. TODO: Replace with API-computed values later.
export function getServiceRequestSummary(requests) {
  return requests.reduce(
    (acc, request) => {
      acc.total += 1;
      const key = SUMMARY_KEYS[request.status];
      if (key) acc[key] += 1;
      return acc;
    },
    {
      total: 0,
      requested: 0,
      accepted: 0,
      inProgress: 0,
      completed: 0,
      rejected: 0,
    }
  );
}

// Pure filter step: booking status pill, preferred date and free-text search
// over service title plus customer name.
export function filterServiceRequests(
  requests,
  { q = "", status = "all", date = "" } = {}
) {
  const query = q.trim().toLowerCase();

  return requests.filter((request) => {
    if (status !== "all" && request.status !== status) return false;
    if (date && request.preferredDate !== date) return false;
    if (
      query &&
      !`${request.serviceTitle} ${request.customerName}`
        .toLowerCase()
        .includes(query)
    ) {
      return false;
    }
    return true;
  });
}

// Which UI actions a booking status exposes. The actions themselves only
// update local UI state — no booking is written anywhere.
export function getRequestActions(status) {
  if (status === "requested") return ["accept", "reject"];
  if (status === "accepted") return ["start"];
  if (status === "in-progress") return ["complete"];
  return [];
}
