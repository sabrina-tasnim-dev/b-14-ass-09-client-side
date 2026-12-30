import { ApiError, apiFetch } from "@/lib/api";

// Used when a booking has no usable service image (legacy records, or a
// service image that was stored as a browser blob URL).
const FALLBACK_IMAGE = "/hero/handyman-repair.jpg";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Local calendar date as YYYY-MM-DD, matching the backend's validation.
export function todayIsoDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function safeImage(value) {
  if (typeof value !== "string") return FALLBACK_IMAGE;
  const src = value.trim();
  if (!src) return FALLBACK_IMAGE;
  // next/image only renders local paths and http(s) URLs; blob: URLs would
  // throw during render, so they fall back to the placeholder.
  if (src.startsWith("/") || /^https?:\/\//i.test(src)) return src;
  return FALLBACK_IMAGE;
}

// The API stores bookings with a Mongo `_id`; the UI keys and links use `id`.
function normalizeBooking(raw) {
  if (!raw || typeof raw !== "object") return null;

  const { _id, ...rest } = raw;

  return {
    ...rest,
    id: _id ?? rest.id ?? "",
    serviceId: rest.serviceId ?? "",
    serviceTitle: rest.serviceTitle ?? "Service",
    serviceImage: safeImage(rest.serviceImage),
    category: rest.category ?? "",
    basePrice: rest.basePrice ?? null,
    technicianName: rest.technicianName ?? "—",
    technicianEmail: rest.technicianEmail ?? "",
    customerName: rest.customerName ?? "",
    customerEmail: rest.customerEmail ?? "",
    customerPhone: rest.customerPhone ?? "",
    address: rest.address ?? "",
    preferredDate: typeof rest.preferredDate === "string" ? rest.preferredDate : "",
    problemDescription: rest.problemDescription ?? "",
    status: rest.status ?? "requested",
    paymentStatus: rest.paymentStatus ?? "unpaid",
    finalAmount: rest.finalAmount ?? null,
  };
}

// Exported so the admin Manage Bookings page can reuse the same row shape
// as the customer and technician booking lists.
export function normalizeBookingList(payload) {
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.bookings)
      ? payload.bookings
      : [];

  return list.map(normalizeBooking).filter(Boolean);
}

// GET /api/bookings — every booking owned by the signed-in customer.
export async function getMyBookings() {
  const payload = await apiFetch("/api/bookings");
  return normalizeBookingList(payload);
}

// POST /api/bookings — creates a "requested" booking for the customer.
export async function createBooking(input) {
  const payload = await apiFetch("/api/bookings", {
    method: "POST",
    body: input,
  });
  return normalizeBooking(payload?.booking);
}

// PATCH /api/bookings/:id/cancel — only requested bookings can be cancelled.
export async function cancelBooking(bookingId) {
  const payload = await apiFetch(
    `/api/bookings/${encodeURIComponent(bookingId)}/cancel`,
    { method: "PATCH" }
  );
  return normalizeBooking(payload?.booking);
}

// GET /api/bookings/technician — every booking assigned to the signed-in
// technician, which is what the Service Requests page renders.
export async function getTechnicianRequests() {
  const payload = await apiFetch("/api/bookings/technician");
  return normalizeBookingList(payload);
}

// PATCH /api/bookings/:id/accept — only the assigned technician can accept,
// and only while the booking is still "requested".
export async function acceptBooking(bookingId) {
  const payload = await apiFetch(
    `/api/bookings/${encodeURIComponent(bookingId)}/accept`,
    { method: "PATCH" }
  );
  return normalizeBooking(payload?.booking);
}

// PATCH /api/bookings/:id/reject — only the assigned technician can reject,
// and only while the booking is still "requested".
export async function rejectBooking(bookingId) {
  const payload = await apiFetch(
    `/api/bookings/${encodeURIComponent(bookingId)}/reject`,
    { method: "PATCH" }
  );
  return normalizeBooking(payload?.booking);
}

// PATCH /api/bookings/:id/start — only the assigned technician can start
// work, and only while the booking is still "accepted".
export async function startBooking(bookingId) {
  const payload = await apiFetch(
    `/api/bookings/${encodeURIComponent(bookingId)}/start`,
    { method: "PATCH" }
  );
  return normalizeBooking(payload?.booking);
}

// PATCH /api/bookings/:id/complete — only the assigned technician can
// complete, and only while the booking is still "in-progress". The final
// amount is stored with the completed booking.
export async function completeBooking(bookingId, finalAmount) {
  const payload = await apiFetch(
    `/api/bookings/${encodeURIComponent(bookingId)}/complete`,
    { method: "PATCH", body: { finalAmount } }
  );
  return normalizeBooking(payload?.booking);
}

// 401 means the session is missing or expired, which the booking UI turns
// into a sign-in prompt instead of a generic failure.
export function isAuthError(error) {
  return error instanceof ApiError && error.status === 401;
}

// 403 means the session is valid but the account is not a technician.
export function isForbiddenError(error) {
  return error instanceof ApiError && error.status === 403;
}

export function toErrorMessage(error, fallback) {
  if (error instanceof ApiError && error.message) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

// Client-side mirror of the backend booking validation.
export function validateBookingForm(values) {
  const errors = {};

  const customerPhone = (values.customerPhone ?? "").trim();
  const address = (values.address ?? "").trim();
  const preferredDate = (values.preferredDate ?? "").trim();
  const problemDescription = (values.problemDescription ?? "").trim();

  if (!customerPhone) {
    errors.customerPhone = "Phone number is required.";
  } else if (customerPhone.length < 6) {
    errors.customerPhone = "Enter a valid contact phone number.";
  }

  if (!address) {
    errors.address = "Service address is required.";
  }

  if (!preferredDate) {
    errors.preferredDate = "Choose a preferred date.";
  } else if (
    !DATE_PATTERN.test(preferredDate) ||
    Number.isNaN(Date.parse(`${preferredDate}T00:00:00`))
  ) {
    errors.preferredDate = "Choose a valid date.";
  } else if (preferredDate < todayIsoDate()) {
    errors.preferredDate = "The date cannot be in the past.";
  }

  if (!problemDescription) {
    errors.problemDescription = "Tell us what needs fixing.";
  } else if (problemDescription.length < 10) {
    errors.problemDescription = "Please add a little more detail (10+ characters).";
  }

  return errors;
}
