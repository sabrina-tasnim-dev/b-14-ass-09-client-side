// Pure selectors for the admin area (dashboard overview and Manage Users).
// They take the mock collections as arguments so the UI stays data-agnostic
// and each call can later be swapped for an API response without touching
// the components.

// Overview statistics: platform account totals plus the service listings
// still waiting for an approval decision.
// TODO: Replace with API-computed values once the backend exists.
export function getAdminStats(users, services) {
  return {
    totalUsers: users.length,
    totalTechnicians: users.filter((user) => user.role === "technician")
      .length,
    pendingServices: services.filter(
      (service) => service.approvalStatus === "pending"
    ).length,
  };
}

// Most recently submitted services (newest first) so the admin can see what
// arrived for review last.
export function getRecentServiceSubmissions(services, limit = 5) {
  return [...services]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

// Most recent bookings across the platform by preferred date, newest first.
export function getRecentBookings(allBookings, limit = 5) {
  return [...allBookings]
    .sort((a, b) => b.preferredDate.localeCompare(a.preferredDate))
    .slice(0, limit);
}

// Roles an admin can assign through the role selector.
export const USER_ROLES = [
  { value: "customer", label: "Customer" },
  { value: "technician", label: "Technician" },
  { value: "admin", label: "Admin" },
];

// Role filter options for the Manage Users page, including "all".
export const USER_ROLE_FILTERS = [
  { value: "all", label: "All Roles" },
  ...USER_ROLES,
];

const ROLE_META = {
  customer: { label: "Customer", badge: "bg-teal/10 text-teal-hover" },
  technician: { label: "Technician", badge: "bg-navy/10 text-navy" },
  admin: { label: "Admin", badge: "bg-orange/10 text-orange" },
};

export function roleMeta(role) {
  return (
    ROLE_META[role] ?? { label: role, badge: "bg-muted text-muted-foreground" }
  );
}

// Summary counts for the Manage Users statistic cards.
// TODO: Replace with API-computed values once the backend exists.
export function getUserStats(userList) {
  return {
    total: userList.length,
    customers: userList.filter((user) => user.role === "customer").length,
    technicians: userList.filter((user) => user.role === "technician").length,
    admins: userList.filter((user) => user.role === "admin").length,
  };
}

// Pure filter step for the Manage Users page: free-text search over name and
// email plus the role pills.
export function filterUsers(userList, { q, role = "all" }) {
  const query = q.trim().toLowerCase();

  return userList.filter((user) => {
    if (role !== "all" && user.role !== role) return false;
    if (query && !`${user.name} ${user.email}`.toLowerCase().includes(query)) {
      return false;
    }
    return true;
  });
}
