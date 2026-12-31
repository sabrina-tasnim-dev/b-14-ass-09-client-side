"use client"

import ProfilePage from "@/components/dashboard/customer/ProfilePage"
import { useAuth } from "@/hooks/useAuth"

export default function CustomerProfileRoute() {
  const { user, status } = useAuth()

  if (status === "loading") {
    return (
      <div className="grid min-h-[300px] place-items-center">
        Loading profile...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="grid min-h-[300px] place-items-center">
        Please sign in to view your profile.
      </div>
    )
  }

  return <ProfilePage profile={user} />
}
