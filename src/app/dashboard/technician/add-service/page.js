import AddServicePage from "@/components/dashboard/technician/AddServicePage"

export const metadata = {
  title: "Add Service | FixMate",
  description:
    "Create a new FixMate service listing for admin review and approval.",
}

export default function AddServiceRoute() {
  return <AddServicePage />
}
