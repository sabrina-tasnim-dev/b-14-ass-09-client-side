// TEMPORARY MOCK DATA — Admin "Transactions" page.
//
// The full `payments` collection the admin monitors. It reuses the shared
// payment mocks (the customer dashboard's Payment History records, the same
// source the customer pages read) and adds the technician email, the Stripe
// checkout session id and the rest of the platform's records, which the
// customer view does not carry. Field names (id, bookingId, serviceTitle,
// customerName, customerEmail, technicianName, technicianEmail, amount,
// currency, transactionId, stripeSessionId, paymentStatus, paidAt) mirror
// the FixMate `payments` collection so the UI can be wired to the real API
// later. Replace this file with an API request without touching the UI
// components.

import { payments as customerPayments } from "@/data/customer-dashboard"

// Extra fields the customer payment mock does not carry yet. In the backend
// they come straight from the `payments` document, so the lookup only exists
// while the data is mocked.
const CUSTOMER_PAYMENT_EXTRAS = {
  "pay-3001": {
    technicianEmail: "e.petrova@fixmate.example",
    stripeSessionId: "cs_test_a9F3kQ2mR7vX1pLd",
  },
  "pay-3002": {
    technicianEmail: "t.rivera@fixmate.example",
    stripeSessionId: "cs_test_b4T8wN6yH2sJ9cZr",
  },
  "pay-3003": {
    technicianEmail: "j.coleman@fixmate.example",
    stripeSessionId: "cs_test_c7D1xV5qE3uK8mQa",
  },
}

// Payments from bookings that only exist outside the customer mock: unpaid
// checkout sessions, completed jobs still awaiting payment and failed
// payment attempts. `paidAt` stays null until the payment succeeds.
const platformPayments = [
  {
    id: "pay-3004",
    bookingId: "bk-1015",
    serviceTitle: "Leak & Pipe Repair",
    customerName: "Priya Shah",
    customerEmail: "p.shah@example.com",
    technicianName: "Marcus Webb",
    technicianEmail: "m.webb@fixmate.example",
    amount: 30,
    currency: "USD",
    transactionId: "txn_9hR4Lm2Qw8eT3vBy",
    stripeSessionId: "cs_test_d2W6zP9iU4oL7nXf",
    paymentStatus: "paid",
    paidAt: "2026-12-03",
  },
  {
    id: "pay-3005",
    bookingId: "bk-1017",
    serviceTitle: "Leak & Pipe Repair",
    customerName: "Sophia Martinez-Whitfield",
    customerEmail:
      "sophia.martinez-whitfield@northbridge-property-management.example.com",
    technicianName: "Marcus Webb",
    technicianEmail: "m.webb@fixmate.example",
    amount: 25,
    currency: "USD",
    transactionId: "txn_3jK7Yb5Ns1rC6zFa",
    stripeSessionId: "cs_test_e5R8mT2aO9pD3vWy",
    paymentStatus: "unpaid",
    paidAt: null,
  },
  {
    id: "pay-3006",
    bookingId: "bk-1001",
    serviceTitle: "Air Conditioner Repair",
    customerName: "Ayesha Rahman",
    customerEmail: "ayesha.rahman@example.com",
    technicianName: "Daniel Ortega",
    technicianEmail: "d.ortega@fixmate.example",
    amount: 40,
    currency: "USD",
    transactionId: "txn_6pL2Fq8Xv4tN9wJh",
    stripeSessionId: "cs_test_f8N3qW7eR1sY5bUc",
    paymentStatus: "unpaid",
    paidAt: null,
  },
  {
    id: "pay-3007",
    bookingId: "bk-1018",
    serviceTitle: "Drain Unclogging",
    customerName: "Hannah Weiss",
    customerEmail: "h.weiss@example.com",
    technicianName: "Marcus Webb",
    technicianEmail: "m.webb@fixmate.example",
    amount: 35,
    currency: "USD",
    transactionId: "txn_1vC9Zm3Kd7pR2xQs",
    stripeSessionId: "cs_test_g1H5vB9tI4nM8dZk",
    paymentStatus: "unpaid",
    paidAt: null,
  },
  {
    id: "pay-3008",
    bookingId: "bk-1012",
    serviceTitle: "Drain Unclogging",
    customerName: "Omar Haddad",
    customerEmail: "o.haddad@example.com",
    technicianName: "Marcus Webb",
    technicianEmail: "m.webb@fixmate.example",
    amount: 35,
    currency: "USD",
    transactionId: "txn_4tN5Rw1Lf6jP8cXe",
    stripeSessionId: "cs_test_h6J2kD8oA3rE9wVm",
    paymentStatus: "unpaid",
    paidAt: null,
  },
  {
    id: "pay-3009",
    bookingId: "bk-1004",
    serviceTitle: "Wiring & Outlet Repair",
    customerName: "Ayesha Rahman",
    customerEmail: "ayesha.rahman@example.com",
    technicianName: "Elena Petrova",
    technicianEmail: "e.petrova@fixmate.example",
    amount: 30,
    currency: "USD",
    transactionId: "txn_7bX3Qs9Vn2mK5tYd",
    stripeSessionId: "cs_test_i3L7pF1uS6cG2xQn",
    paymentStatus: "unpaid",
    paidAt: null,
  },
  {
    id: "pay-3010",
    bookingId: "bk-1002",
    serviceTitle: "Leak & Pipe Repair",
    customerName: "Ayesha Rahman",
    customerEmail: "ayesha.rahman@example.com",
    technicianName: "Marcus Webb",
    technicianEmail: "m.webb@fixmate.example",
    amount: 25,
    currency: "USD",
    transactionId: "txn_2mK8Tw4Bq9hZ1nPr",
    stripeSessionId: "cs_test_j9M4rT8yV2dL6kBs",
    paymentStatus: "unpaid",
    paidAt: null,
  },
  {
    id: "pay-3011",
    bookingId: "bk-1003",
    serviceTitle: "Drain Unclogging",
    customerName: "Ayesha Rahman",
    customerEmail: "ayesha.rahman@example.com",
    technicianName: "Marcus Webb",
    technicianEmail: "m.webb@fixmate.example",
    amount: 35,
    currency: "USD",
    transactionId: "txn_5nD1Yp7Gc3wF8rUt",
    stripeSessionId: "cs_test_k2P6mX4zE7qB1vJh",
    paymentStatus: "unpaid",
    paidAt: null,
  },
  {
    id: "pay-3012",
    bookingId: "bk-1008",
    serviceTitle: "Refrigerator Repair",
    customerName: "Ayesha Rahman",
    customerEmail: "ayesha.rahman@example.com",
    technicianName: "Tomas Rivera",
    technicianEmail: "t.rivera@fixmate.example",
    amount: 35,
    currency: "USD",
    transactionId: "txn_8qR6Nv2Ld5sT3yWm",
    stripeSessionId: "cs_test_l5Q1nA9iJ4tR8wZp",
    paymentStatus: "failed",
    paidAt: null,
  },
  {
    id: "pay-3013",
    bookingId: "bk-1007",
    serviceTitle: "Interior Wall Painting",
    customerName: "Ayesha Rahman",
    customerEmail: "ayesha.rahman@example.com",
    technicianName: "Sofia Almeida",
    technicianEmail: "s.almeida@fixmate.example",
    amount: 120,
    currency: "USD",
    transactionId: "txn_3wJ9Bx5Rm1kD7pNv",
    stripeSessionId: "cs_test_m8S4oC2pK5uY3xAe",
    paymentStatus: "failed",
    paidAt: null,
  },
  {
    id: "pay-3014",
    bookingId: "bk-1016",
    serviceTitle: "Drain Unclogging",
    customerName: "Daniel Okafor",
    customerEmail: "d.okafor@example.com",
    technicianName: "Marcus Webb",
    technicianEmail: "m.webb@fixmate.example",
    amount: 35,
    currency: "USD",
    transactionId: "txn_6zF2Lc8Tq4vB9hMd",
    stripeSessionId: "cs_test_n1T7sE5rW8iO2zIg",
    paymentStatus: "failed",
    paidAt: null,
  },
]

// Full collection: the reused customer payments plus the platform records,
// paid first (newest paid date first) and unpaid sessions behind them.
const reusedCustomerPayments = customerPayments.map((payment) => ({
  ...payment,
  ...CUSTOMER_PAYMENT_EXTRAS[payment.id],
}))

const adminPayments = [...reusedCustomerPayments, ...platformPayments].sort(
  (a, b) => (b.paidAt ?? "").localeCompare(a.paidAt ?? "")
)

export default adminPayments
