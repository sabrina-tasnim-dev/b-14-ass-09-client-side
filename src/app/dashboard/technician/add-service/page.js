import AddServicePage from "@/components/dashboard/technician/AddServicePage"
import { technician } from "@/data/technician-dashboard"

export const metadata = {
  title: "Add Service | FixMate",
  description:
    "Create a new FixMate service listing for admin review and approval.",
}

export default function AddServiceRoute() {
  return <AddServicePage technician={technician} />
}
