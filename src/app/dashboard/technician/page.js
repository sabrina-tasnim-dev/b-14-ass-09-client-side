import TechnicianOverviewPage from "@/components/dashboard/technician/TechnicianOverviewPage"

// The overview is a client component: it reads the signed-in technician from
// the session and fetches their services and booking requests from the API.
export default function TechnicianDashboardRoute() {
  return <TechnicianOverviewPage />
}
