import Link from "next/link"
import { BadgeCheck, Inbox, Layers, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import StatsCards from "@/components/dashboard/customer/StatsCards"
import RecentServiceRequests from "@/components/dashboard/technician/RecentServiceRequests"
import MyServicesOverview from "@/components/dashboard/technician/MyServicesOverview"

const statCards = [
  {
    key: "totalServices",
    label: "Total Services",
    icon: Layers,
    iconClass: "bg-navy/10 text-navy",
    description: "Services listed under your profile",
  },
  {
    key: "approvedServices",
    label: "Approved Services",
    icon: BadgeCheck,
    iconClass: "bg-teal/10 text-teal-hover",
    description: "Live and visible to customers",
  },
  {
    key: "pendingRequests",
    label: "Pending Requests",
    icon: Inbox,
    iconClass: "bg-orange/10 text-orange",
    description: "Requests waiting for your response",
  },
]

export default function TechnicianOverviewPage({
  technician,
  stats,
  requests,
  services,
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold text-navy">
            Welcome back, {technician.name}!
          </h2>
          <p className="mt-1.5 text-sm text-ash">
            Manage your services, respond to incoming repair requests and keep
            your listings up to date.
          </p>
        </div>
        <Button
          type="button"
          render={<Link href="/dashboard/technician/add-service" />}
          nativeButton={false}
          className="h-10 w-fit shrink-0 bg-teal px-4 text-white hover:bg-teal-hover"
        >
          <Plus aria-hidden="true" />
          Add New Service
        </Button>
      </header>

      <StatsCards
        stats={stats}
        cards={statCards}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        ariaLabel="Service statistics"
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentServiceRequests requests={requests} />
        </div>
        <div className="min-w-0">
          <MyServicesOverview services={services} />
        </div>
      </div>
    </div>
  )
}
