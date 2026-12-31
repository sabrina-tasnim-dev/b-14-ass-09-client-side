
"use client"

import { Check, ChevronDown, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { USER_ROLES } from "@/lib/admin-dashboard"

export default function UserRoleMenu({ user, currentUserId, onSelect }) {
  if (user.id === currentUserId) {
    return (
      <Button
        type="button"
        size="xs"
        variant="outline"
        disabled
        title="Admins cannot change their own role"
        className="gap-1.5 text-ash"
      >
        <Lock aria-hidden="true" />
        Your Account
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Change role for ${user.name}`}
        className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-xs font-medium text-navy transition-colors outline-none hover:border-teal hover:text-teal focus-visible:ring-2 focus-visible:ring-teal/40"
      >
        Change Role
        <ChevronDown className="size-3.5" aria-hidden="true" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={6} className="min-w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1.5">
            <span className="block truncate text-sm font-medium text-foreground">
              {user.name}
            </span>
            <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
              Currently {user.role}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        {USER_ROLES.map((role) => {
          const isCurrent = role.value === user.role

          return (
            <DropdownMenuItem
              key={role.value}
              disabled={isCurrent}
              onClick={() => onSelect(user, role.value)}
              className="justify-between gap-4"
            >
              {role.label}
              {isCurrent ? (
                <Check className="size-4" aria-hidden="true" />
              ) : null}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
