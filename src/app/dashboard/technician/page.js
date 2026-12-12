import TechnicianOverviewPage from "@/components/dashboard/technician/TechnicianOverviewPage"
import { technician, serviceRequests } from "@/data/technician-dashboard"
import {
  getRecentRequests,
  getTechnicianServices,
  getTechnicianStats,
} from "@/lib/technician-dashboard"
import allServices from "@/data/services"

const RECENT_SERVICES_LIMIT = 4

export default function TechnicianDashboardRoute() {
  const services = getTechnicianServices(allServices, technician)
  const stats = getTechnicianStats(services, serviceRequests)
  const recentRequests = getRecentRequests(serviceRequests)
  const recentServices = services.slice(0, RECENT_SERVICES_LIMIT)

  return (
    <TechnicianOverviewPage
      technician={technician}
      stats={stats}
      requests={recentRequests}
      services={recentServices}
    />
  )
}
