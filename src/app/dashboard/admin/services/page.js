import AdminServicesPage from "@/components/dashboard/admin/services/AdminServicesPage"
import adminServices from "@/data/admin-services"

export const metadata = {
  title: "Manage Services | FixMate",
  description:
    "Review, approve and manage technician service listings across the FixMate platform.",
}

export default function AdminServicesRoute() {
  return <AdminServicesPage services={adminServices} />
}
