import ProfilePage from "@/components/dashboard/customer/ProfilePage"
import mockProfile from "@/data/mock-profile"

export default function CustomerProfileRoute() {
  return <ProfilePage profile={mockProfile} />
}
