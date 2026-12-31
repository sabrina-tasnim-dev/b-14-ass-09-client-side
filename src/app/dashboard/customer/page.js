
"use client"

import { useEffect, useState } from "react"
import { Loader2, RefreshCw } from "lucide-react"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import RecentBookings from "@/components/dashboard/customer/RecentBookings"
import BookingStatusOverview from "@/components/dashboard/customer/BookingStatusOverview"
import QuickActions from "@/components/dashboard/customer/QuickActions"
import { getMyBookings } from "@/lib/bookings"
import { getCustomerPayments } from "@/lib/payments"
import { useAuth } from "@/hooks/useAuth"
import {
  getBookingStatusCounts,
  getCustomerStats,
} from "@/lib/customer-dashboard"

const RECENT_BOOKINGS_LIMIT = 5

export default function CustomerDashboardOverviewPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  async function loadDashboard() {
    setLoading(true)
    setError("")

    try {
      const [bookingData, paymentData] = await Promise.all([
        getMyBookings(),
        getCustomerPayments(),
      ])

      setBookings(bookingData)
      setPayments(paymentData)
    } catch (err) {
      setError(err.message || "Could not load dashboard data.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  let cancelled = false

  async function fetchDashboard() {
    try {
      const [bookingData, paymentData] = await Promise.all([
        getMyBookings(),
        getCustomerPayments(),
      ])

      if (!cancelled) {
        setBookings(bookingData)
        setPayments(paymentData)
      }
    } catch (err) {
      if (!cancelled) {
        setError(err.message || "Could not load dashboard data.")
      }
    } finally {
      if (!cancelled) {
        setLoading(false)
      }
    }
  }

  fetchDashboard()

  return () => {
    cancelled = true
  }
}, [])

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center gap-2 text-ash">
        <Loader2 className="size-5 animate-spin" />
        <span>Loading your dashboard...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-line bg-white p-6 text-center">
        <p className="text-sm text-danger">{error}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal px-4 py-2 text-sm font-medium text-white hover:bg-teal-hover"
        >
          <RefreshCw className="size-4" />
          Try Again
        </button>
      </div>
    )
  }

  const stats = getCustomerStats(bookings, payments)
  const statusCounts = getBookingStatusCounts(bookings)

  const recentBookings = [...bookings]
    .sort((a, b) =>
      (b.preferredDate || "").localeCompare(a.preferredDate || "")
    )
    .slice(0, RECENT_BOOKINGS_LIMIT)

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="text-2xl font-semibold text-navy">
          Welcome back, {user?.name || "there"}!
        </h2>
        <p className="mt-1.5 text-sm text-ash">
         Here&apos;s an overview of your repair requests and recent activity.
        </p>
      </section>

      <StatsCards stats={stats} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentBookings bookings={recentBookings} />
        </div>

        <BookingStatusOverview
          statusCounts={statusCounts}
          total={stats.totalBookings}
        />
      </div>

      <QuickActions />
    </div>
  )
}
