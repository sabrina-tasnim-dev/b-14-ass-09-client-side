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
