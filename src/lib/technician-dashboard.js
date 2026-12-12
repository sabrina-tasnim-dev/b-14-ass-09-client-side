// Pure selectors for the Technician Dashboard. They take the mock collections
// as arguments so the UI stays data-agnostic and each call can later be
// swapped for an API response without touching the components.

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
// newest first. TODO: Replace with an API request later, e.g.
// `const res = await fetch("/api/services?mine=1"); return res.json();`
export function getTechnicianServices(allServices, technician) {
  return allServices
    .filter((service) => service.technicianEmail === technician.email)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// Overview statistics: service counts by approval status plus the number of
// incoming requests still waiting for a response.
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

// Most recent incoming requests by preferred date, newest first.
export function getRecentRequests(requests, limit = 5) {
  return [...requests]
    .sort((a, b) => b.preferredDate.localeCompare(a.preferredDate))
    .slice(0, limit);
}
