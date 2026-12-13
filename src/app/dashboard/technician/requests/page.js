import ServiceRequestsPage from "@/components/dashboard/technician/ServiceRequestsPage"
import { serviceRequests } from "@/data/technician-dashboard"

export const metadata = {
  title: "Service Requests | FixMate",
  description:
    "Review, accept and track the repair requests sent to your FixMate services.",
}

export default function ServiceRequestsRoute() {
  return <ServiceRequestsPage requests={serviceRequests} />
}
