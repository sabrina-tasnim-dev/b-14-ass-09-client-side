"use client"

import { useMemo, useState } from "react"
import {
  CheckCircle2,
  CreditCard,
  Receipt,
  SearchX,
  TrendingUp,
  Wallet,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import TransactionsFilters from "@/components/dashboard/admin/transactions/TransactionsFilters"
import TransactionsList from "@/components/dashboard/admin/transactions/TransactionsList"
import TransactionDetailsDialog from "@/components/dashboard/admin/transactions/TransactionDetailsDialog"
import {
  filterTransactions,
  getTransactionStats,
} from "@/lib/admin-transactions"

const EMPTY_FILTERS = {
  q: "",
  status: "all",
  date: "",
}

const transactionStatCards = [
  {
    key: "totalRevenue",
    label: "Total Revenue",
    icon: Wallet,
    iconClass: "bg-emerald-100 text-emerald-700",
    description: "Sum of all successful payments",
    isCurrency: true,
  },
  {
    key: "totalTransactions",
    label: "Total Transactions",
    icon: CreditCard,
    iconClass: "bg-navy/10 text-navy",
    description: "Payment records on the platform",
  },
  {
    key: "successfulPayments",
    label: "Successful Payments",
    icon: CheckCircle2,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Payments that completed successfully",
  },
  {
    key: "averageAmount",
    label: "Average Transaction Amount",
    icon: TrendingUp,
    iconClass: "bg-orange/10 text-orange",
    description: "Mean amount across all transactions",
    isCurrency: true,
  },
]

// Read-only monitoring page: the admin can search, filter and inspect any
// payment on the platform, but no refund, delete or status change is ever
// made from here.
export default function AdminTransactionsPage({ payments }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [details, setDetails] = useState(null)

  const stats = getTransactionStats(payments)
  const results = useMemo(
    () => filterTransactions(payments, filters),
    [payments, filters]
  )

  function handleFilterChange(patch) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function handleClearFilters() {
    setFilters(EMPTY_FILTERS)
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold text-navy">Transactions</h2>
          <p className="mt-1.5 text-sm text-ash">
            Monitor every payment made across the platform, from successful
            checkout sessions to pending and failed attempts, with amounts and
            payment dates at a glance.
          </p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-navy shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <CreditCard className="size-4 text-teal" aria-hidden="true" />
          {stats.totalTransactions} total{" "}
          {stats.totalTransactions === 1 ? "transaction" : "transactions"}
        </span>
      </header>

      <StatsCards
        stats={stats}
        cards={transactionStatCards}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        ariaLabel="Transaction statistics"
      />

      <TransactionsFilters
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {payments.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <Receipt className="mx-auto size-10 text-ash" aria-hidden="true" />
          <h3 className="mt-4 text-base font-semibold text-navy">
            No transactions yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Payments made by customers across the platform will appear here as
            soon as the first checkout session is created.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-line bg-white px-6 py-14 text-center">
          <SearchX
            className="mx-auto size-10 text-ash"
            aria-hidden="true"
          />
          <h3 className="mt-4 text-base font-semibold text-navy">
            No transactions match your filters
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ash">
            Try a different search term, payment status or date, or clear the
            filters to see every transaction.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={handleClearFilters}
            className="mt-5"
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <TransactionsList
          payments={results}
          onViewDetails={setDetails}
        />
      )}

      <TransactionDetailsDialog
        payment={details}
        onClose={() => setDetails(null)}
      />
    </div>
  )
}
