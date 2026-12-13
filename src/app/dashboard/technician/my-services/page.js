import MyServicesPage from "@/components/dashboard/technician/MyServicesPage"
import technicianServices from "@/data/technician-services"

export const metadata = {
  title: "My Services | FixMate",
  description:
    "Manage your FixMate service listings, availability and approval status.",
}

export default function MyServicesRoute() {
  return <MyServicesPage services={technicianServices} />
}
