// Pure selectors for the admin "Manage Services" review queue. They take
// the mock collection as an argument so the UI stays data-agnostic and each
// call can later be swapped for an API response without touching the
// components.

import { serviceCategoryLabel } from "@/lib/my-services"

// Approval filter options for the Manage Services page, including "all".
export const SERVICE_APPROVAL_FILTERS = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

// Summary counts for the Manage Services statistic cards.
// TODO: Replace with API-computed values once the backend exists.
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
