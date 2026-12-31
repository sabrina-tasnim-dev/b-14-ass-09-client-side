import { ApiError, apiPublicFetch } from "@/lib/api";

// Canonical service categories shared across homepage, discovery filters,
// service creation/editing, and technician/admin views.
export const SERVICE_CATEGORIES = [
  { value: "smartphone", label: "Smartphone" },
  { value: "laptop-pc", label: "Laptop & PC" },
  { value: "ac", label: "AC" },
  { value: "refrigerator", label: "Refrigerator" },
  { value: "tv", label: "TV" },
  { value: "washing-machine", label: "Washing Machine" },
  { value: "electrical", label: "Electrical" },
];

const CATEGORY_LABELS = Object.fromEntries(
  SERVICE_CATEGORIES.map(({ value, label }) => [value, label])
);

export function serviceCategoryLabel(value) {
  if (!value) return "";
  return (
    CATEGORY_LABELS[value] ??
    String(value)
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase())
  );
}

// Service mode options, shared by the filter pills and the service cards.
export const SERVICE_MODES = [
  { value: "all", label: "All" },
  { value: "home-visit", label: "Home Visit" },
  { value: "shop-drop-off", label: "Shop Drop-off" },
];

export function serviceModeLabel(value) {
  return SERVICE_MODES.find((mode) => mode.value === value)?.label ?? value;
}

// The API stores services with a Mongo `_id`; the UI links and keys use `id`.
export function normalizeService(service) {
  if (!service || typeof service !== "object") return null;
  const { _id, ...rest } = service;
  return { ...rest, id: _id ?? rest.id };
}

function normalizeServiceList(payload) {
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.services)
      ? payload.services
      : [];

  return list.map(normalizeService).filter(Boolean);
}

// Approved and available services from GET /api/services. The availability
// toggle is applied on top by filterServices.
export async function getServices() {
  const payload = await apiPublicFetch("/api/services");
  return normalizeServiceList(payload);
}

// Single service lookup for the details page (/services/[id]) via
// GET /api/services/:id. Returns null when the service does not exist (or the
// id is not a valid one) so the page can call notFound().
export async function getServiceById(id) {
  try {
    const payload = await apiPublicFetch(
      `/api/services/${encodeURIComponent(id)}`
    );
    return normalizeService(payload?.service);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return null;
    }
    throw error;
  }
}

// Up to `limit` related services for the details page: same category first,
// then the other public services. The current service is never included.
export async function getRelatedServices(service, limit = 3) {
  const services = await getServices();
  const candidates = services.filter((item) => item.id !== service.id);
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
      const text = `${service.title} ${service.description} ${service.category} ${serviceCategoryLabel(service.category)}`.toLowerCase();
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
