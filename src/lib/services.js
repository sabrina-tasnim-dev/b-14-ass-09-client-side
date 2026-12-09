import mockServices from "@/data/services";

// Service mode options, shared by the filter pills and the service cards.
export const SERVICE_MODES = [
  { value: "all", label: "All" },
  { value: "home-visit", label: "Home Visit" },
  { value: "shop-drop-off", label: "Shop Drop-off" },
];

export function serviceModeLabel(value) {
  return SERVICE_MODES.find((mode) => mode.value === value)?.label ?? value;
}

// Returns the services the public listing may show (approved only).
// The availability toggle is applied on top by filterServices.
// TODO: Replace the mock data + delay with a real API request later, e.g.
// `const res = await fetch("/api/services"); return res.json();`
export async function getServices() {
  // Small delay so the loading skeleton is visible with mock data.
  await new Promise((resolve) => setTimeout(resolve, 400));
  return mockServices.filter((service) => service.approvalStatus === "approved");
}

// Single service lookup for the details page (/services/[id]).
// Returns null when the id does not exist so the page can call notFound().
// TODO: Replace with an API request later, e.g.
// `const res = await fetch(\`/api/services/${id}\`); return res.json();`
export async function getServiceById(id) {
  return mockServices.find((service) => service.id === id) ?? null;
}

// Up to `limit` related services for the details page: same category first,
// then other approved services. The current service is never included.
// TODO: Replace with an API request later, e.g.
// `const res = await fetch(\`/api/services/${id}/related\`); return res.json();`
export async function getRelatedServices(service, limit = 3) {
  const candidates = mockServices.filter(
    (item) =>
      item.id !== service.id && item.approvalStatus === "approved"
  );
  const sameCategory = candidates.filter(
    (item) => item.category === service.category
  );
  const otherCategories = candidates.filter(
    (item) => item.category !== service.category
  );

  return [...sameCategory, ...otherCategories].slice(0, limit);
}

// Pure filter step: search text, category, service mode and availability.
export function filterServices(services, { q, category, mode, available }) {
  const query = q.trim().toLowerCase();

  return services.filter((service) => {
    if (category !== "all" && service.category !== category) return false;
    if (mode !== "all" && service.serviceMode !== mode) return false;
    if (available && !service.isAvailable) return false;
    if (query) {
      const text = `${service.title} ${service.description}`.toLowerCase();
      if (!text.includes(query)) return false;
    }
    return true;
  });
}

// Pure sort step. "default" keeps the original order of the data source.
export function sortServices(services, sort) {
  const sorted = [...services];

  if (sort === "price-asc") {
    sorted.sort((a, b) => a.basePrice - b.basePrice);
  } else if (sort === "price-desc") {
    sorted.sort((a, b) => b.basePrice - a.basePrice);
  } else if (sort === "newest") {
    sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return sorted;
}
