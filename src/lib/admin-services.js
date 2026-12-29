// Selectors and API access for the admin "Manage Services" review queue.
// The selectors stay pure so the UI is data-agnostic, while the fetch
// helpers talk to the admin-only endpoints on the backend.

import { ApiError, apiFetch } from "@/lib/api"
import { normalizeService } from "@/lib/services"
import { serviceCategoryLabel } from "@/lib/my-services"

// Fields the review table renders that a stored document may not carry yet.
const SERVICE_DEFAULTS = {
  image: "",
  description: "",
  serviceArea: "",
  technicianName: "",
  technicianEmail: "",
  approvalStatus: "pending",
  isAvailable: true,
}

function normalizeAdminService(raw) {
  const service = normalizeService(raw)
  return service ? { ...SERVICE_DEFAULTS, ...service } : null
}

function normalizeAdminServiceList(payload) {
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.services)
      ? payload.services
      : []

  return list.map(normalizeAdminService).filter(Boolean)
}

// Approval filter options for the Manage Services page, including "all".
export const SERVICE_APPROVAL_FILTERS = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

// Summary counts for the Manage Services statistic cards, derived from the
// list returned by GET /api/admin/services.
export function getServiceStats(serviceList) {
  return {
    total: serviceList.length,
    pending: serviceList.filter(
      (service) => service.approvalStatus === "pending"
    ).length,
    approved: serviceList.filter(
      (service) => service.approvalStatus === "approved"
    ).length,
    rejected: serviceList.filter(
      (service) => service.approvalStatus === "rejected"
    ).length,
  }
}

// Category filter options derived from the collection itself, so the select
// always matches whatever categories the backend returns later.
export function getServiceCategoryOptions(serviceList) {
  const seen = new Set()
  const options = []

  for (const service of serviceList) {
    if (seen.has(service.category)) continue
    seen.add(service.category)
    options.push({
      value: service.category,
      label: serviceCategoryLabel(service.category),
    })
  }

  return options.sort((a, b) => a.label.localeCompare(b.label))
}

// Pure filter step for the Manage Services page: free-text search over the
// service title and technician name plus the approval status and category
// selects.
export function filterAdminServices(
  serviceList,
  { q, approval = "all", category = "all" }
) {
  const query = q.trim().toLowerCase()

  return serviceList.filter((service) => {
    if (approval !== "all" && service.approvalStatus !== approval) return false
    if (category !== "all" && service.category !== category) return false
    if (query) {
      const text = `${service.title} ${service.technicianName}`.toLowerCase()
      if (!text.includes(query)) return false
    }
    return true
  })
}

// GET /api/admin/services — every listing on the platform, admin only.
export async function fetchAdminServices() {
  const payload = await apiFetch("/api/admin/services")
  return normalizeAdminServiceList(payload)
}

// PATCH /api/admin/services/:id/approval — records the approve/reject
// decision. The backend validates the id and the action and keeps the
// ownership fields untouched.
export async function reviewService(serviceId, action) {
  const payload = await apiFetch(
    `/api/admin/services/${encodeURIComponent(serviceId)}/approval`,
    { method: "PATCH", body: { action } }
  )
  return normalizeAdminService(payload?.service)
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
