import AdminUsersPage from "@/components/dashboard/admin/users/AdminUsersPage"
import { admin } from "@/data/admin-dashboard"
import { users } from "@/data/admin-users"

export const metadata = {
  title: "Manage Users | FixMate",
  description:
    "Search, filter and manage user roles across the FixMate platform.",
}

export default function AdminUsersRoute() {
  return <AdminUsersPage users={users} currentUser={admin} />
}
