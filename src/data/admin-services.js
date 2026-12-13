// TEMPORARY MOCK DATA — Admin "Manage Services" review queue.
//
// The full `services` collection the admin reviews: it reuses the shared
// services mock (the same source the admin overview reads through
// src/data/admin-dashboard.js) and adds a few extra submissions so the
// pending, approved and rejected filters all contain realistic samples.
// Replace the whole file with an API request later without touching the
// UI components.

import { services as baseServices } from "@/data/admin-dashboard"

const additionalServices = [
  {
    id: "oven-stove-repair",
    title: "Oven & Stove Repair",
    category: "appliance-repair",
    description:
      "Diagnose and repair gas and electric ovens, hobs and stoves that will not heat, ignite or hold temperature.",
    image: "/hero/appliance-repair.jpg",
    basePrice: 45,
    estimatedDuration: "1-2 hours",
    serviceMode: "home-visit",
    serviceArea: "Downtown & Midtown",
    technicianName: "Tomas Rivera",
    technicianEmail: "t.rivera@fixmate.example",
    approvalStatus: "pending",
    isAvailable: true,
    createdAt: "2026-03-19",
  },
  {
    id: "ceiling-fan-installation",
    title: "Ceiling Fan Installation",
    category: "electrical",
    description:
      "Safe installation of ceiling fans and exhaust fans with wiring checks and balance testing.",
    image: "/hero/electrical-repair.jpg",
    basePrice: 55,
    estimatedDuration: "1-2 hours",
    serviceMode: "home-visit",
    serviceArea: "Citywide (within 15 km)",
    technicianName: "Elena Petrova",
    technicianEmail: "e.petrova@fixmate.example",
    approvalStatus: "approved",
    isAvailable: true,
    createdAt: "2026-03-12",
  },
  {
    id: "solar-water-heater-repair",
    title: "Solar Water Heater Repair",
    category: "plumbing",
    description:
      "Fault finding and repairs for solar water heaters, including tank leaks, sensors and circulation pumps.",
    image: "/services/plumbing.jpg",
    basePrice: 90,
    estimatedDuration: "2-3 hours",
    serviceMode: "home-visit",
    serviceArea: "North district",
    technicianName: "Marcus Webb",
    technicianEmail: "m.webb@fixmate.example",
    approvalStatus: "rejected",
    isAvailable: false,
    createdAt: "2026-03-05",
  },
  {
    id: "curtain-rail-fitting",
    title: "Curtain Rail & Blinds Fitting",
    category: "home-maintenance",
    description:
      "Supply and fit curtain rails, tracks and blinds with secure wall or ceiling mounting.",
    image: "/hero/handyman-repair.jpg",
    basePrice: 40,
    estimatedDuration: "1 hour",
    serviceMode: "home-visit",
    serviceArea: "Downtown & Midtown",
    technicianName: "Jack Coleman",
    technicianEmail: "j.coleman@fixmate.example",
    approvalStatus: "rejected",
    isAvailable: false,
    createdAt: "2026-03-16",
  },
]

// Full collection, deduplicated by id so a shared mock id is never listed
// twice in the review queue.
const seenServiceIds = new Set()
const adminServices = [...baseServices, ...additionalServices].filter(
  (service) => {
    if (seenServiceIds.has(service.id)) return false
    seenServiceIds.add(service.id)
    return true
  }
)

export default adminServices
