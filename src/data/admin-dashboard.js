// TEMPORARY MOCK DATA — Admin Dashboard.
//
// Stand-in for the future backend (MongoDB + API). It holds the signed-in
// admin. The platform `users` collection lives in src/data/admin-users.js
// and is imported by the routes that need it. The `services` export
// composes the shared services mock with the extra technician listings so
// the review queue contains pending submissions. Bookings are reused from
// the customer and technician dashboard mocks in the route file. Replace
// these sources with API responses later without touching the UI
// components.

import allServices from "@/data/services"
import technicianServices from "@/data/technician-services"

const admin = {
  id: "usr-000",
  name: "Nadia Chowdhury",
  email: "n.chowdhury@fixmate.example",
  phone: "+1 415 555 0100",
  area: "Head Office",
  role: "admin",
  image: null,
  joinedAt: "2025-01-06",
};

// Full `services` collection for the admin review queue: the shared listing
// mock plus the technician's extra listings, deduplicated by id.
const seenServiceIds = new Set();
const services = [...allServices, ...technicianServices].filter((service) => {
  if (seenServiceIds.has(service.id)) return false;
  seenServiceIds.add(service.id);
  return true;
});

export { admin, services };
