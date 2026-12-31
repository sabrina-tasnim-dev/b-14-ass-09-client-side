
"use client"

import { Bell, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function DashboardTopbar({
  user,
  onMenuClick,
  title = "Customer Dashboard",
  description,
}) {
  const userName = user?.name || "User"
  const userEmail = user?.email || ""

  const subtitle =
    description ??
    `Welcome back, ${userName}. Here is your repair activity at a glance.`

  const initials = userName
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          aria-label="Open sidebar menu"
          className="text-navy hover:bg-surface hover:text-navy lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold text-navy sm:text-lg">
            {title}
          </h1>
          <p className="hidden truncate text-xs text-ash sm:block">
            {subtitle}
          </p>
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Notifications"
          className="relative text-navy hover:bg-surface hover:text-navy"
        >
          <Bell className="size-5" aria-hidden="true" />
          <span
            className="absolute top-1.5 right-1.5 size-2 rounded-full bg-orange ring-2 ring-white"
            aria-hidden="true"
          />
        </Button>

        <div className="flex items-center gap-2.5 border-l border-line pl-3">
          <Avatar>
            {user?.image ? (
              <AvatarImage src={user.image} alt={userName} />
            ) : null}
            <AvatarFallback className="bg-teal/15 font-medium text-teal-hover">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="hidden min-w-0 md:block">
            <p className="truncate text-sm font-medium text-navy">
              {userName}
            </p>
            <p className="truncate text-xs text-ash">
              {userEmail}
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}
