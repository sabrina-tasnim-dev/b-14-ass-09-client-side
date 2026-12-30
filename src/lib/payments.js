import { ApiError, apiFetch } from "@/lib/api";

// The `payments` documents the API returns keep their Stripe/Mongo field
// names (`_id`, `bookingTitle`, `status`, `checkoutSessionId`,
// `stripePaymentIntentId`, ...). The payment tables read the UI's field
// names, so only real API fields are mapped here and anything the record
// does not carry renders as an em dash instead of a made-up value.
function normalizePayment(raw) {
  if (!raw || typeof raw !== "object") return null;

  const { _id, ...rest } = raw;
  const status = typeof rest.status === "string" ? rest.status : "pending";
  const currency =
    typeof rest.currency === "string" && rest.currency
      ? rest.currency.toUpperCase()
      : "USD";

  return {
    ...rest,
    id: _id ?? rest.id ?? "",
    bookingId: rest.bookingId ?? "",
    serviceTitle: rest.bookingTitle || "Booking",
    customerName: rest.customerName ?? "—",
    customerEmail: rest.customerEmail ?? "—",
    technicianName: rest.technicianName ?? "—",
    technicianEmail: rest.technicianEmail ?? "—",
    amount:
      typeof rest.amount === "number" && Number.isFinite(rest.amount)
        ? rest.amount
        : null,
    currency,
    // Only a completed payment has a Stripe payment intent; open and expired
    // checkout sessions fall back to their session reference.
    transactionId:
      rest.stripePaymentIntentId || rest.checkoutSessionId || "—",
    stripeSessionId: rest.checkoutSessionId ?? "",
    checkoutSessionId: rest.checkoutSessionId ?? "",
    // The API's statuses are pending/succeeded/expired; the tables filter on
    // paid/unpaid.
    paymentStatus: status === "succeeded" ? "paid" : "unpaid",
    paidAt: rest.paidAt ?? null,
  };
}

function normalizePaymentList(list) {
  if (!Array.isArray(list)) return [];
  return list.map(normalizePayment).filter(Boolean);
}

// POST /api/payments/checkout — opens (or reuses) a Stripe Checkout Session
// for one of the customer's own completed, unpaid bookings. On success the
// caller redirects the browser to `url`; the backend is the only place that
// ever marks a booking as paid.
//
// A 409 for an already paid booking arrives as an ApiError whose `code` is
// "BOOKING_ALREADY_PAID".
export async function startCheckout(bookingId) {
  const payload = await apiFetch("/api/payments/checkout", {
    method: "POST",
    body: { bookingId },
  });

  const url = typeof payload?.url === "string" ? payload.url : "";
  if (!url) {
    throw new ApiError("The API did not return a checkout URL.");
  }

  return { ...payload, url };
}

// GET /api/payments — the signed-in customer's own payment history. The
// endpoint only returns payments that already succeeded.
export async function getCustomerPayments() {
  const payload = await apiFetch("/api/payments");
  return normalizePaymentList(payload?.payments);
}

// GET /api/payments/transactions — admin-only list of every payment record.
export async function getAdminTransactions() {
  const payload = await apiFetch("/api/payments/transactions");
  return normalizePaymentList(payload?.transactions);
}

// Looks up the payment the Stripe webhook already verified for a Checkout
// Session. Only succeeded payments are listed by GET /api/payments, so a
// match means the payment is confirmed. This is a read-only lookup: the
// frontend never marks a booking as paid.
export async function findVerifiedPayment(sessionId) {
  if (typeof sessionId !== "string" || !sessionId.trim()) return null;

  const payments = await getCustomerPayments();
  const id = sessionId.trim();

  return payments.find((payment) => payment.checkoutSessionId === id) ?? null;
}

// 401 means the session is missing or expired, which the payment UI turns
// into a sign-in prompt instead of a generic failure.
export function isAuthError(error) {
  return error instanceof ApiError && error.status === 401;
}

export function toErrorMessage(error, fallback) {
  if (error instanceof ApiError && error.message) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export default startCheckout;
