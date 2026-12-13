import AdminTransactionsPage from "@/components/dashboard/admin/transactions/AdminTransactionsPage"
import adminPayments from "@/data/admin-payments"

export const metadata = {
  title: "Transactions | FixMate",
  description:
    "Monitor every payment made across the FixMate platform, with statuses, amounts and payment dates at a glance.",
}

export default function AdminTransactionsRoute() {
  return <AdminTransactionsPage payments={adminPayments} />
}
