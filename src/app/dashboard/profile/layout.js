
import ProfileLayoutClient from "./ProfileLayoutClient"

export const metadata = {
  title: "My Profile | FixMate",
  description: "Manage your personal information and profile details.",
}

export default function ProfileLayout({ children }) {
  return <ProfileLayoutClient>{children}</ProfileLayoutClient>
}
