"use client"

import { UserRound, Wrench } from "lucide-react"
import { cn } from "cn"

const roles = [
  {
    value: "customer",
    label: "Customer",
    description: "Book repair services",
    icon: UserRound,
  },
  {
    value: "technician",
    label: "Technician",
    description: "Offer repair services",
    icon: Wrench,
  },
]

export default function RoleSelector({ value, onChange, error }) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm leading-none font-medium text-navy">
        Account Role
      </legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Account Role">
        {roles.map((role) => {
          const selected = value === role.value
          const Icon = role.icon
          return (
            <button
              key={role.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(role.value)}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-lg border p-3.5 text-left transition-colors outline-none",
                "focus-visible:ring-2 focus-visible:ring-teal/50",
                selected
                  ? "border-teal bg-teal-light/40 ring-1 ring-teal"
                  : "border-line bg-white hover:border-teal/40 hover:bg-surface"
              )}
            >
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-md",
                  selected ? "bg-teal text-white" : "bg-surface text-ash"
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-navy">
                {role.label}
              </span>
              <span className="text-xs text-ash">{role.description}</span>
            </button>
          )
        })}
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}
