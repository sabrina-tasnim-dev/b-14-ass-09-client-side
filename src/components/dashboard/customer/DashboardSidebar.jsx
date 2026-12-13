"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  CalendarCheck,
  CirclePlus,
  ClipboardList,
  CreditCard,
  Inbox,
  LayoutDashboard,
  LogOut,
  UserRound,
  Users,
  Wrench,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import Logo from "@/components/shared/Logo"

const customerNavItems = [
  { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
  {
    label: "My Bookings",
    href: "/dashboard/customer/bookings",
    icon: CalendarCheck,
  },
  {
    label: "Payment History",
    href: "/dashboard/customer/payments",
    icon: CreditCard,
  },
  { label: "My Profile", href: "/dashboard/profile", icon: UserRound },
]

const technicianNavItems = [
  { label: "Overview", href: "/dashboard/technician", icon: LayoutDashboard },
  {
    label: "Service Requests",
    href: "/dashboard/technician/requests",
    icon: Inbox,
  },
  {
    label: "My Services",
    href: "/dashboard/technician/my-services",
    icon: Wrench,
  },
  {
    label: "Add Service",
    href: "/dashboard/technician/add-service",
    icon: CirclePlus,
  },
  { label: "My Profile", href: "/dashboard/profile", icon: UserRound },
]

const adminNavItems = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
  {
    label: "Services",
    href: "/dashboard/admin/services",
    icon: ClipboardList,
  },
  {
    label: "Bookings",
    href: "/dashboard/admin/bookings",
    icon: CalendarCheck,
  },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: CreditCard,
  },
  { label: "My Profile", href: "/dashboard/profile", icon: UserRound },
]

const navItemsByVariant = {
  customer: customerNavItems,
  technician: technicianNavItems,
  admin: adminNavItems,
}

const exactMatchRoutes = new Set([
  "/dashboard/customer",
  "/dashboard/technician",
  "/dashboard/admin",
])

function isNavItemActive(pathname, href) {
  if (exactMatchRoutes.has(href)) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

function SidebarNav({ pathname, navItems, onNavigate }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4" aria-label="Dashboard">
      {navItems.map((item) => {
        const active = isNavItemActive(pathname, item.href)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-teal-light/70 ${
              active
                ? "bg-teal text-white shadow-sm"
                : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

function SignOutAction({ onNavigate }) {
  return (
    <div className="border-t border-white/10 px-3 py-4">
      <button
        type="button"
        onClick={onNavigate}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white outline-none focus-visible:ring-2 focus-visible:ring-teal-light/70"
      >
        <LogOut className="size-4 shrink-0" aria-hidden="true" />
        Sign Out
      </button>
    </div>
  )
}

export default function DashboardSidebar({
  open,
  onOpenChange,
  variant = "customer",
}) {
  const pathname = usePathname()
  const navItems = navItemsByVariant[variant] ?? customerNavItems

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-navy lg:flex">
        <div className="border-b border-white/10 px-4 py-4">
          <Logo />
        </div>
        <SidebarNav pathname={pathname} navItems={navItems} />
        <SignOutAction />
      </aside>

      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-72 gap-0 border-r border-white/10 bg-navy p-0 text-white sm:max-w-xs"
        >
          <SheetHeader className="border-b border-white/10 px-4 py-4">
            <SheetTitle className="text-white">
              <Logo wordmarkClassName="text-white" />
            </SheetTitle>
          </SheetHeader>
          <SidebarNav
            pathname={pathname}
            navItems={navItems}
            onNavigate={() => onOpenChange(false)}
          />
          <SignOutAction onNavigate={() => onOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  )
}
