import AdminTransactionsPage from "@/components/dashboard/admin/transactions/AdminTransactionsPage"

export const metadata = {
  title: "Transactions | FixMate",
  description:
    "Monitor every payment made across the FixMate platform, with statuses, amounts and payment dates at a glance.",
}

// The list is loaded client-side from GET /api/payments/transactions so the
// page can show loading, error/retry and empty states.
export default function AdminTransactionsRoute() {
  return <AdminTransactionsPage />
}
