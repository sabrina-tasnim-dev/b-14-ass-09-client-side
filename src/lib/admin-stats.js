import { apiFetch } from "@/lib/api";

// The six overview statistics the admin dashboard renders. Values always
// come back as finite numbers so the cards can never show NaN.
const STAT_KEYS = [
  "totalUsers",
  "totalTechnicians",
  "pendingServices",
  "totalBookings",
  "completedBookings",
  "totalRevenue",
];

function toCount(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : 0;
}

// GET /api/admin/stats — admin-only. Throws ApiError (401/403/5xx) which
// the dashboard turns into the error/retry state.
export async function fetchAdminStats() {
  const payload = await apiFetch("/api/admin/stats");
  const stats = payload?.stats;

  if (!stats || typeof stats !== "object") {
    throw new Error("The API response did not contain any statistics.");
  }

  return STAT_KEYS.reduce((result, key) => {
    result[key] = toCount(stats[key]);
    return result;
  }, {});
}

export default fetchAdminStats;
