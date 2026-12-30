"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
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
import {
  getAdminTransactions,
  isAuthError,
  toErrorMessage,
} from "@/lib/payments"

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

const GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"

function TransactionsSkeleton() {
  return (
    <div
      className="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Loading transactions"
    >
      <header>
        <span className="block h-7 w-44 animate-pulse rounded bg-surface" />
        <span className="mt-2 block h-4 w-full max-w-2xl animate-pulse rounded bg-surface" />
      </header>
      <div className={GRID_CLASS}>
        {[0, 1, 2, 3].map((card) => (
          <span
            key={card}
            className="h-28 animate-pulse rounded-xl border border-line bg-white"
          />
        ))}
      </div>
      <span className="h-36 animate-pulse rounded-xl border border-line bg-white" />
      <span className="h-72 animate-pulse rounded-xl border border-line bg-white" />
    </div>
  )
}

function TransactionsError({ error, onRetry }) {
  const signedOut = isAuthError(error)
  const forbidden = error?.status === 403

  return (
    <div
      role="alert"
      className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
    >
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-navy">
        {signedOut
          ? "Please sign in to view transactions"
          : forbidden
            ? "Administrator access required"
            : "We couldn't load the transactions"}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
        {signedOut
          ? "Your session has expired. Sign in again to see platform payments."
          : forbidden
            ? "This page is only available to FixMate administrators."
            : toErrorMessage(
                error,
                "Something went wrong while fetching the transactions. Please try again."
              )}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Button
          type="button"
          onClick={onRetry}
          className="bg-teal text-white hover:bg-teal-hover"
        >
          Try Again
        </Button>
        {signedOut ? (
          <Button
            type="button"
            render={<Link href="/sign-in" />}
            nativeButton={false}
            variant="outline"
            className="border-line bg-white text-navy hover:bg-surface"
          >
            Sign In
          </Button>
        ) : null}
      </div>
    </div>
  )
}

function TransactionsHeader({ total }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold text-navy">Transactions</h2>
        <p className="mt-1.5 text-sm text-ash">
          Monitor every payment made across the platform, from successful
          checkout sessions to pending and failed attempts, with amounts and
          payment dates at a glance.
        </p>
      </div>
      {total === null ? null : (
        <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-navy shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
          <CreditCard className="size-4 text-teal" aria-hidden="true" />
          {total} total {total === 1 ? "transaction" : "transactions"}
        </span>
      )}
    </header>
  )
}

// Read-only monitoring page: the admin can search, filter and inspect any
// payment on the platform, but no refund, delete or status change is ever
// made from here. The list itself comes from GET /api/payments/transactions.
export default function AdminTransactionsPage() {
  const [status, setStatus] = useState("loading")
  const [payments, setPayments] = useState([])
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [details, setDetails] = useState(null)

  useEffect(() => {
    let active = true

    getAdminTransactions()
      .then((list) => {
        if (!active) return
        setPayments(list)
        setStatus("ready")
      })
      .catch((caught) => {
        if (!active) return
        setError(caught)
        setStatus("error")
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const stats = useMemo(() => getTransactionStats(payments), [payments])
  const results = useMemo(
    () => filterTransactions(payments, filters),
    [payments, filters]
  )

  function handleRetry() {
    setError(null)
    setStatus("loading")
    setReloadKey((key) => key + 1)
  }

  function handleFilterChange(patch) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function handleClearFilters() {
    setFilters(EMPTY_FILTERS)
  }

  if (status === "loading") {
    return <TransactionsSkeleton />
  }

  if (status === "error") {
    return (
      <div className="flex flex-col gap-6">
        <TransactionsHeader total={null} />
        <TransactionsError error={error} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <TransactionsHeader total={stats.totalTransactions} />

      <StatsCards
        stats={stats}
        cards={transactionStatCards}
        className={GRID_CLASS}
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
