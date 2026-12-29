import AdminServicesPage from "@/components/dashboard/admin/services/AdminServicesPage"

export const metadata = {
  title: "Manage Services | FixMate",
  description:
    "Review, approve and manage technician service listings across the FixMate platform.",
}

// The review queue is fetched client-side from GET /api/admin/services by
// AdminServicesPage, so the page only owns its metadata and shell.
export default function AdminServicesRoute() {
  return <AdminServicesPage />
}
