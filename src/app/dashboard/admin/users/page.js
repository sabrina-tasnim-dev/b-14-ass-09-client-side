import AdminUsersPage from "@/components/dashboard/admin/users/AdminUsersPage"

export const metadata = {
  title: "Manage Users | FixMate",
  description:
    "Search, filter and manage user roles across the FixMate platform.",
}

// The account list is fetched client-side from GET /api/admin/users by
// AdminUsersPage, so the page only owns its metadata and shell.
export default function AdminUsersRoute() {
  return <AdminUsersPage />
}
