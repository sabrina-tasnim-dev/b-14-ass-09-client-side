"use client"

import Link from "next/link"
import { AlertTriangle, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import RecentServiceSubmissions from "@/components/dashboard/admin/RecentServiceSubmissions"
import AdminRecentBookings from "@/components/dashboard/admin/AdminRecentBookings"
import AdminQuickActions from "@/components/dashboard/admin/AdminQuickActions"
import AdminStatsCards from "@/components/dashboard/admin/AdminStatsCards"
import { useAuth } from "@/hooks/useAuth"

const SIGNED_OUT_COPY = {
  title: "Please sign in to view the admin dashboard",
  message: "Your session has expired. Sign in again to access this page.",
}

const FORBIDDEN_COPY = {
  title: "Administrator access required",
  message:
    "This dashboard is only available to FixMate administrator accounts.",
}

function OverviewHeader({ name }) {
  return (
    <section>
      <h2 className="text-2xl font-semibold text-navy">Admin Dashboard</h2>
      {name ? (
        <p className="mt-1.5 text-sm text-ash">
          Welcome back, {name}. Here is what is happening across FixMate right
          now.
        </p>
      ) : null}
      <p className={`${name ? "mt-1" : "mt-1.5"} text-sm text-ash`}>
        Review new service submissions, manage user accounts and keep the
        platform&apos;s bookings and transactions running smoothly.
      </p>
    </section>
  )
}

function StatusCard({ icon, iconClass, title, message, children }) {
  return (
    <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
      <span
        className={`mx-auto flex size-12 items-center justify-center rounded-full ${iconClass}`}
      >
        {icon}
      </span>
      <h3 className="mt-4 text-base font-semibold text-navy">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
        {message}
      </p>
      {children ? <div className="mt-5 flex justify-center">{children}</div> : null}
    </div>
  )
}

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="h-14 w-72 animate-pulse rounded-lg bg-line" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((card) => (
          <span
            key={card}
            className="h-28 animate-pulse rounded-xl border border-line bg-white"
          />
        ))}
      </div>
      <span className="h-64 animate-pulse rounded-xl border border-line bg-white" />
      <span className="h-64 animate-pulse rounded-xl border border-line bg-white" />
    </div>
  )
}

// Overview route: greets the signed-in administrator and links into the
// platform activity. The statistics, recent service submissions and recent
// bookings all load from the admin API inside their own sections, so each
// one owns its loading, error/retry and empty state.
export default function AdminOverviewPage() {
  const auth = useAuth()

  const status =
    auth.status === "loading"
      ? "loading"
      : auth.status !== "authenticated"
        ? "signed-out"
        : auth.user?.role !== "admin"
          ? "forbidden"
          : "ready"

  if (status === "loading") {
    return <OverviewSkeleton />
  }

  if (status === "signed-out") {
    return (
      <div className="flex flex-col gap-6">
        <OverviewHeader />
        <StatusCard
          icon={<AlertTriangle className="size-6" aria-hidden="true" />}
          iconClass="bg-danger/10 text-danger"
          title={SIGNED_OUT_COPY.title}
          message={SIGNED_OUT_COPY.message}
        >
          <Button
            type="button"
            render={<Link href="/sign-in" />}
            nativeButton={false}
            className="bg-teal text-white hover:bg-teal-hover"
          >
            Sign In
          </Button>
        </StatusCard>
      </div>
    )
  }

  if (status === "forbidden") {
    return (
      <div className="flex flex-col gap-6">
        <OverviewHeader name={auth.user?.name} />
        <StatusCard
          icon={<Lock className="size-6" aria-hidden="true" />}
          iconClass="bg-amber-100 text-amber-700"
          title={FORBIDDEN_COPY.title}
          message={FORBIDDEN_COPY.message}
        >
          <Button
            type="button"
            render={<Link href="/dashboard" />}
            nativeButton={false}
            variant="outline"
            className="border-line bg-white text-navy hover:bg-surface"
          >
            Back to Dashboard
          </Button>
        </StatusCard>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <OverviewHeader name={auth.user?.name} />

      <AdminStatsCards />

      <RecentServiceSubmissions />

      <AdminRecentBookings />

      <AdminQuickActions />
    </div>
  )
}
