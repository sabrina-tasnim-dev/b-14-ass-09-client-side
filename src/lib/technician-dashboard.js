// Pure selectors for the Technician Dashboard Overview. They take the
// collections as arguments (API responses on the overview, local fixtures on
// the admin pages) so the UI stays data-agnostic.

export const APPROVAL_STATUS_META = {
  approved: { label: "Approved", badge: "bg-emerald-100 text-emerald-700" },
  pending: { label: "Pending Review", badge: "bg-amber-100 text-amber-700" },
  rejected: { label: "Rejected", badge: "bg-danger/10 text-danger" },
};

export function approvalStatusMeta(approvalStatus) {
  return (
    APPROVAL_STATUS_META[approvalStatus] ?? {
      label: approvalStatus,
      badge: "bg-muted text-muted-foreground",
    }
  );
}

// The signed-in technician's services from the shared `services` collection,
// newest first. Only the local fixture chain (admin dashboard) still uses it;
// the Technician Overview reads the same listings from GET /api/services/mine.
export function getTechnicianServices(allServices, technician) {
  return allServices
    .filter((service) => service.technicianEmail === technician.email)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// Overview statistics: service counts by approval status plus the number of
// incoming requests still waiting for a response. Both collections come from
// the API, so the numbers always match the technician's MongoDB records.
export function getTechnicianStats(services, requests) {
  return {
    totalServices: services.length,
    approvedServices: services.filter(
      (service) => service.approvalStatus === "approved"
    ).length,
    pendingRequests: requests.filter((request) => request.status === "requested")
      .length,
  };
}

// Most recent incoming requests, newest first. Bookings carry a `createdAt`
// timestamp from MongoDB; fall back to the preferred date for records that
// do not have one yet.
export function getRecentRequests(requests, limit = 5) {
  return [...requests]
    .sort((a, b) =>
      (b.createdAt || b.preferredDate || "").localeCompare(
        a.createdAt || a.preferredDate || ""
      )
    )
    .slice(0, limit);
}
