// Pure selectors for the admin "Transactions" page. They take the mock
// `payments` collection as an argument so the UI stays data-agnostic and
// each call can later be swapped for an API response without touching the
// components.

// Payment status filter options for the Transactions page, including "all".
export const PAYMENT_STATUS_FILTERS = [
  { value: "all", label: "All Payments" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
  { value: "failed", label: "Failed" },
];

// Summary values for the Transactions statistic cards. Revenue only counts
// successful payments; the average covers every transaction on record.
// TODO: Replace with API-computed values once the backend exists.
export function getTransactionStats(paymentList) {
  const total = paymentList.length;
  const paidPayments = paymentList.filter(
    (payment) => payment.paymentStatus === "paid"
  );
  const totalAmount = paymentList.reduce(
    (sum, payment) => sum + payment.amount,
    0
  );

  return {
    totalTransactions: total,
    totalRevenue: paidPayments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    ),
    successfulPayments: paidPayments.length,
    averageAmount: total === 0 ? 0 : Math.round(totalAmount / total),
  };
}

// Pure filter step for the Transactions page: free-text search over the
// service title, customer name, technician name and transaction id, plus
// the payment status and paid date selects.
export function filterTransactions(
  paymentList,
  { q = "", status = "all", date = "" } = {}
) {
  const query = q.trim().toLowerCase();

  return paymentList.filter((payment) => {
    if (status !== "all" && payment.paymentStatus !== status) return false;
    if (date && payment.paidAt !== date) return false;
    if (query) {
      const text = `${payment.serviceTitle} ${payment.customerName} ${payment.technicianName} ${payment.transactionId}`.toLowerCase();
      if (!text.includes(query)) return false;
    }
    return true;
  });
}
