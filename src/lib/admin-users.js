import { ApiError, apiFetch } from "@/lib/api";

// The roles the platform supports, in the order the role menu lists them.
const ALLOWED_ROLES = ["customer", "technician", "admin"];

// Shape a stored account into the row the Manage Users table renders. The
// API already strips credentials; this only fills in the optional details
// so every cell shows something sensible when a field was never provided.
function normalizeUser(raw) {
  if (!raw || typeof raw !== "object") return null;

  const id = raw.id ?? raw._id;
  if (!id) return null;

  return {
    id: String(id),
    name: typeof raw.name === "string" ? raw.name : "",
    email: typeof raw.email === "string" ? raw.email : "",
    phone: raw.phone || "—",
    role: ALLOWED_ROLES.includes(raw.role) ? raw.role : "customer",
    area: raw.area || "—",
    image: raw.image ?? null,
    joinedAt: raw.joinedAt ?? raw.createdAt ?? null,
  };
}

function normalizeUserList(payload) {
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.users)
      ? payload.users
      : [];

  return list.map(normalizeUser).filter(Boolean);
}

// GET /api/admin/users — every registered account, admin only.
export async function fetchAdminUsers() {
  const payload = await apiFetch("/api/admin/users");
  return normalizeUserList(payload);
}

// PATCH /api/admin/users/:id — switches another account's role. The backend
// rejects unknown ids, unsupported roles and self-changes.
export async function updateUserRole(userId, role) {
  const payload = await apiFetch(
    `/api/admin/users/${encodeURIComponent(userId)}`,
    { method: "PATCH", body: { role } }
  );
  return normalizeUser(payload?.user);
}

// 401 means the session is missing or expired, which the UI turns into a
// sign-in prompt instead of a generic failure.
export function isAuthError(error) {
  return error instanceof ApiError && error.status === 401;
}

// 403 means the session is valid but the account is not an administrator.
export function isForbiddenError(error) {
  return error instanceof ApiError && error.status === 403;
}

export function toErrorMessage(error, fallback) {
  if (error instanceof ApiError && error.message) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
