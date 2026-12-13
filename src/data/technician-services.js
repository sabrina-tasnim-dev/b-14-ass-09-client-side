// TEMPORARY MOCK DATA — My Services page.
//
// The signed-in technician's service listings in the `services` collection
// shape. It reuses the shared `services` mock (the same source the
// Dashboard Overview reads through getTechnicianServices) and adds further
// listings so every approval status, availability state and service mode is
// represented. Replace the whole file with an API request later without
// touching the UI components.

import allServices from "@/data/services"
import { technician } from "@/data/technician-dashboard"
import { getTechnicianServices } from "@/lib/technician-dashboard"

const byTechnician = {
  technicianName: technician.name,
  technicianEmail: technician.email,
}

const additionalServices = [
  {
    id: "smartphone-screen-repair",
    title: "Smartphone Screen Replacement",
    category: "smartphone",
    description:
      "Replace cracked or unresponsive smartphone screens with quality parts and a warranty on workmanship.",
    image: "/services/electrical.jpg",
    basePrice: 45,
    estimatedDuration: "1-2 hours",
    serviceMode: "home-visit",
    serviceArea: "Downtown & Midtown",
    approvalStatus: "approved",
    isAvailable: true,
    createdAt: "2026-01-22",
    ...byTechnician,
  },
  {
    id: "laptop-diagnostics-repair",
    title: "Laptop Diagnostics & Repair",
    category: "laptop-pc",
    description:
      "Full hardware and software diagnostics for laptops and desktops, with repairs for batteries, keyboards and drives.",
    image: "/hero/appliance-repair.jpg",
    basePrice: 40,
    estimatedDuration: "1-2 hours",
    serviceMode: "home-visit",
    serviceArea: "Citywide (within 15 km)",
    approvalStatus: "approved",
    isAvailable: true,
    createdAt: "2026-02-11",
    ...byTechnician,
  },
  {
    id: "ac-remote-sensor-fix",
    title: "AC Remote & Sensor Repair",
    category: "ac",
    description:
      "Fix faulty remotes, thermostats and sensors that stop an air conditioner from starting or cooling properly.",
    image: "/services/ac-repair.jpg",
    basePrice: 35,
    estimatedDuration: "1 hour",
    serviceMode: "home-visit",
    serviceArea: "Downtown & Midtown",
    approvalStatus: "approved",
    isAvailable: true,
    createdAt: "2026-02-24",
    ...byTechnician,
  },
  {
    id: "refrigerator-cooling-repair",
    title: "Refrigerator Cooling Repair",
    category: "refrigerator",
    description:
      "Diagnose and fix cooling failures, unusual noises and thermostat faults in fridges and freezers.",
    image: "/services/refrigerator.jpg",
    basePrice: 55,
    estimatedDuration: "1-2 hours",
    serviceMode: "home-visit",
    serviceArea: "North district",
    approvalStatus: "approved",
    isAvailable: false,
    createdAt: "2026-03-03",
    ...byTechnician,
  },
  {
    id: "tv-led-backlight-repair",
    title: "TV LED Backlight Repair",
    category: "tv",
    description:
      "Replace failed LED strips and backlights that leave a TV dim, flickering or showing no picture.",
    image: "/why-choose/technician-repair.jpg",
    basePrice: 70,
    estimatedDuration: "2-3 days",
    serviceMode: "shop-drop-off",
    serviceArea: "Central service hub",
    approvalStatus: "rejected",
    isAvailable: false,
    createdAt: "2026-03-10",
    ...byTechnician,
  },
  {
    id: "washing-machine-control-board",
    title: "Washing Machine Control Board Repair",
    category: "washing-machine",
    description:
      "Repair or replace faulty control boards and panels that stop a washing machine from starting its cycle.",
    image: "/about/technician-at-work.jpg",
    basePrice: 60,
    estimatedDuration: "2-3 days",
    serviceMode: "shop-drop-off",
    serviceArea: "Central service hub",
    approvalStatus: "pending",
    isAvailable: true,
    createdAt: "2026-03-15",
    ...byTechnician,
  },
  {
    id: "home-ups-wiring-repair",
    title: "Home UPS & Wiring Repair",
    category: "electrical",
    description:
      "Repair UPS units, stabilisers and home wiring faults that cause sudden power cuts or sparking outlets.",
    image: "/hero/electrical-repair.jpg",
    basePrice: 35,
    estimatedDuration: "1 hour",
    serviceMode: "home-visit",
    serviceArea: "Downtown & Midtown",
    approvalStatus: "pending",
    isAvailable: true,
    createdAt: "2026-03-17",
    ...byTechnician,
  },
]

const technicianServices = [
  ...getTechnicianServices(allServices, technician),
  ...additionalServices,
].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

export default technicianServices
