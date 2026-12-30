// Pure selectors for the admin "Transactions" page. They take the payment
// list as an argument so the UI stays data-agnostic; the list itself comes
// from GET /api/payments/transactions (see src/lib/payments.js).

// Payment status filter options for the Transactions page, including "all".
export const PAYMENT_STATUS_FILTERS = [
  { value: "all", label: "All Payments" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
  { value: "failed", label: "Failed" },
];

// The API stores full timestamps while the date input carries a bare
// "YYYY-MM-DD", so both are reduced to the local calendar date before they
// are compared.
function toDateKey(value) {
  if (!value) return "";

  const date =
    value instanceof Date
      ? value
      : typeof value === "string" && value.includes("T")
        ? new Date(value)
        : new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "";

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Summary values for the Transactions statistic cards. Revenue only counts
// successful payments; the average covers every transaction on record.
// Computed in the browser because the payments endpoint returns records,
// not aggregates.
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
    if (date && toDateKey(payment.paidAt) !== date) return false;
    if (query) {
      const text = `${payment.serviceTitle} ${payment.customerName} ${payment.technicianName} ${payment.transactionId}`.toLowerCase();
      if (!text.includes(query)) return false;
    }
    return true;
  });
}
