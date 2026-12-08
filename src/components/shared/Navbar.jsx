"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Wrench,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  UserRound,
  LogOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@/hooks/useAuth"

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "About Us", href: "/about" },
]

function dashboardHref(role) {
  switch (role) {
    case "technician":
      return "/dashboard/technician"
    case "admin":
      return "/dashboard/admin"
    default:
      return "/dashboard/customer"
  }
}

function isActive(pathname, href) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-teal-light/70"
      aria-label="FixMate home"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-teal text-white">
        <Wrench className="size-5" aria-hidden="true" />
      </span>
      <span className="text-lg font-semibold tracking-tight text-white">
        FixMate
      </span>
    </Link>
  )
}

function DesktopNavLink({ label, href, pathname }) {
  const active = isActive(pathname, href)
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-teal-light/70 ${
        active
          ? "bg-white/10 text-teal-light"
          : "text-white/80 hover:bg-white/5 hover:text-white"
      }`}
    >
      {label}
    </Link>
  )
}

function UserMenu({ user, signOut, align = "end" }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-1.5 rounded-lg p-1 outline-none focus-visible:ring-2 focus-visible:ring-teal-light/70"
        aria-label="Open account menu"
      >
        <Avatar size="sm">
          {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
          <AvatarFallback className="bg-teal/20 text-teal-light">
            {user.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <ChevronDown className="size-3.5 text-white/70" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} sideOffset={8} className="min-w-56">
        <DropdownMenuLabel className="px-2 py-1.5">
          <span className="block truncate text-sm font-medium text-foreground">
            {user.name}
          </span>
          <span className="mt-0.5 block truncate text-xs font-normal capitalize text-muted-foreground">
            {user.role}
            {user.email ? ` · ${user.email}` : ""}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={
            <Link
              href={dashboardHref(user.role)}
              className="flex w-full items-center gap-2"
            />
          }
        >
          <LayoutDashboard className="size-4" aria-hidden="true" />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem
          render={
            <Link
              href="/dashboard/profile"
              className="flex w-full items-center gap-2"
            />
          }
        >
          <UserRound className="size-4" aria-hidden="true" />
          Update Profile
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => signOut()}
          className="gap-2"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AuthArea({ status, user, signOut, className = "" }) {
  if (status === "loading") {
    return (
      <div
        className={`flex items-center gap-3 ${className}`}
        aria-hidden="true"
      >
        <span className="h-8 w-16 animate-pulse rounded-lg bg-white/10" />
        <span className="h-8 w-20 animate-pulse rounded-lg bg-white/10" />
      </div>
    )
  }

  if (status === "authenticated" && user) {
    return (
      <div className={className}>
        <UserMenu user={user} signOut={signOut} />
      </div>
    )
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Button
        variant="ghost"
        render={<Link href="/sign-in" />}
        nativeButton={false}
        className="text-white hover:bg-white/10 hover:text-white"
      >
        Sign In
      </Button>
      <Button
        render={<Link href="/sign-up" />}
        nativeButton={false}
        className="bg-teal text-white hover:bg-teal-hover"
      >
        Sign Up
      </Button>
    </div>
  )
}

function MobileNav({ status, user, signOut, pathname }) {
  const [open, setOpen] = useState(false)

  function close() {
    setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            className="text-white hover:bg-white/10 hover:text-white lg:hidden"
          />
        }
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-72 border-l border-white/10 bg-navy p-0 text-white sm:max-w-xs"
      >
        <SheetHeader className="flex-row items-center justify-between border-b border-white/10 px-4 py-3.5">
          <SheetTitle className="text-white">
            <span className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-teal text-white">
                <Wrench className="size-4" aria-hidden="true" />
              </span>
              FixMate
            </span>
          </SheetTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={close}
            aria-label="Close navigation menu"
            className="text-white hover:bg-white/10 hover:text-white"
          >
            <X className="size-5" aria-hidden="true" />
          </Button>
        </SheetHeader>

        <nav className="flex flex-col gap-1 px-3 py-4" aria-label="Mobile">
          {navLinks.map((link) => {
            const active = isActive(pathname, link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={close}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-teal-light/70 ${
                  active
                    ? "bg-white/10 text-teal-light"
                    : "text-white/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-white/10 px-3 py-4">
          {status === "loading" ? (
            <div className="flex flex-col gap-2" aria-hidden="true">
              <span className="h-9 w-full animate-pulse rounded-lg bg-white/10" />
              <span className="h-9 w-full animate-pulse rounded-lg bg-white/10" />
            </div>
          ) : status === "authenticated" && user ? (
            <div className="flex flex-col gap-1">
              <div className="mb-2 flex items-center gap-3 px-2">
                <Avatar size="sm">
                  {user.image ? (
                    <AvatarImage src={user.image} alt={user.name} />
                  ) : null}
                  <AvatarFallback className="bg-teal/20 text-teal-light">
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {user.name}
                  </p>
                  <p className="truncate text-xs capitalize text-white/60">
                    {user.role}
                  </p>
                </div>
              </div>
              <Link
                href={dashboardHref(user.role)}
                onClick={close}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />
                Dashboard
              </Link>
              <Link
                href="/dashboard/profile"
                onClick={close}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
              >
                <UserRound className="size-4" aria-hidden="true" />
                Update Profile
              </Link>
              <button
                type="button"
                onClick={() => {
                  close()
                  signOut()
                }}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                render={<Link href="/sign-in" onClick={close} />}
                nativeButton={false}
                className="w-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                Sign In
              </Button>
              <Button
                render={<Link href="/sign-up" onClick={close} />}
                nativeButton={false}
                className="w-full bg-teal text-white hover:bg-teal-hover"
              >
                Sign Up
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

const Navbar = () => {
  const pathname = usePathname()
  const { status, user, signOut } = useAuth()

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex"
          aria-label="Primary"
        >
          {navLinks.map((link) => (
            <DesktopNavLink
              key={link.href}
              label={link.label}
              href={link.href}
              pathname={pathname}
            />
          ))}
        </nav>

        <div className="hidden lg:block">
          <AuthArea status={status} user={user} signOut={signOut} />
        </div>

        <MobileNav
          status={status}
          user={user}
          signOut={signOut}
          pathname={pathname}
        />
      </div>
    </header>
  )
}

export default Navbar
