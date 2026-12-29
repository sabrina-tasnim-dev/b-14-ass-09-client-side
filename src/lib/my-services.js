import { ApiError, apiFetch } from "@/lib/api"
import { normalizeService } from "@/lib/services"

export const APPROVAL_FILTERS = [
  { value: "all", label: "All Statuses" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
]

export const AVAILABILITY_FILTERS = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "unavailable", label: "Unavailable" },
]

const CATEGORY_LABELS = {
  smartphone: "Smartphone",
  "laptop-pc": "Laptop & PC",
  ac: "AC",
  refrigerator: "Refrigerator",
  tv: "TV",
  "washing-machine": "Washing Machine",
  electrical: "Electrical",
  plumbing: "Plumbing",
  "air-conditioning": "Air Conditioning",
  "appliance-repair": "Appliance Repair",
  painting: "Painting",
  "home-maintenance": "Home Maintenance",
}

export function serviceCategoryLabel(value) {
  return (
    CATEGORY_LABELS[value] ??
    value.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
  )
}

export function availabilityMeta(isAvailable) {
  return isAvailable
    ? { label: "Available", badge: "bg-teal/10 text-teal-hover" }
    : { label: "Unavailable", badge: "bg-slate-100 text-slate-600" }
}

// Pure filter step for the My Services page: free-text search over title
// plus category, approval status and availability pills.
export function filterTechnicianServices(services, { q, approval, availability }) {
  const query = q.trim().toLowerCase()

  return services.filter((service) => {
    if (approval !== "all" && service.approvalStatus !== approval) return false
    if (availability === "available" && !service.isAvailable) return false
    if (availability === "unavailable" && service.isAvailable) return false
    if (query) {
      const text = `${service.title} ${service.category} ${serviceCategoryLabel(
        service.category
      )}`.toLowerCase()
      if (!text.includes(query)) return false
    }
    return true
  })
}

// The technician-facing API surface. Every call is authenticated, so the
// backend scopes results to the signed-in technician and rejects anyone who
// is not the owner of the service.
function withServiceDefaults(service) {
  return {
    image: "",
    description: "",
    serviceArea: "",
    technicianName: "",
    technicianEmail: "",
    approvalStatus: "pending",
    isAvailable: true,
    ...service,
  }
}

function normalizeMyService(raw) {
  const service = normalizeService(raw)
  return service ? withServiceDefaults(service) : null
}

function normalizeMyServiceList(payload) {
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.services)
      ? payload.services
      : []

  return list.map(normalizeMyService).filter(Boolean)
}

// GET /api/services/mine — every listing owned by the signed-in technician.
export async function getMyServices() {
  const payload = await apiFetch("/api/services/mine")
  return normalizeMyServiceList(payload)
}

// POST /api/services — creates a listing that starts as pending, so only an
// admin can make it visible to customers.
export async function createService(details) {
  const payload = await apiFetch("/api/services", {
    method: "POST",
    body: details,
  })
  return normalizeMyService(payload?.service)
}

// PATCH /api/services/:id — detail edits. The backend returns the service
// back to pending so an admin re-approves it.
export async function updateServiceDetails(serviceId, details) {
  const payload = await apiFetch(
    `/api/services/${encodeURIComponent(serviceId)}`,
    { method: "PATCH", body: details }
  )
  return normalizeMyService(payload?.service)
}

// PATCH /api/services/:id/availability — visibility toggle only; the approval
// status is never changed by this call.
export async function setServiceAvailability(serviceId, isAvailable) {
  const payload = await apiFetch(
    `/api/services/${encodeURIComponent(serviceId)}/availability`,
    { method: "PATCH", body: { isAvailable } }
  )
  return normalizeMyService(payload?.service)
}

// DELETE /api/services/:id — owner only.
export async function deleteService(serviceId) {
  return apiFetch(`/api/services/${encodeURIComponent(serviceId)}`, {
    method: "DELETE",
  })
}

// 401 means the session is missing or expired, which the UI turns into a
// sign-in prompt instead of a generic failure.
export function isAuthError(error) {
  return error instanceof ApiError && error.status === 401
}

// 403 means the session is valid but the account is not a technician.
export function isForbiddenError(error) {
  return error instanceof ApiError && error.status === 403
}

export function toErrorMessage(error, fallback) {
  if (error instanceof ApiError && error.message) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}
