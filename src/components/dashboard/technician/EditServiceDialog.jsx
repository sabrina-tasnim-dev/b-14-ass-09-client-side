"use client"

import { useState } from "react"
import { AlertTriangle, ChevronDown } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SERVICE_CATEGORIES, SERVICE_MODES } from "@/components/dashboard/technician/AddServiceForm"
import { serviceCategoryLabel } from "@/lib/my-services"
import { cn } from "cn"

const inputBaseClass =
  "h-10 rounded-lg border border-line bg-white px-3 text-sm text-navy transition-colors outline-none placeholder:text-ash focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40"

const SAVE_NOTE =
  "This is a UI preview — no changes were saved. In FixMate, saving an edit returns the service to Pending until an admin re-approves it."

function toFormValues(service) {
  if (!service) {
    return {
      title: "",
      category: "",
      basePrice: "",
      estimatedDuration: "",
      serviceMode: "",
      serviceArea: "",
      description: "",
    }
  }

  return {
    title: service.title,
    category: service.category,
    basePrice: String(service.basePrice),
    estimatedDuration: service.estimatedDuration,
    serviceMode: service.serviceMode,
    serviceArea: service.serviceArea,
    description: service.description,
  }
}

function Field({ id, label, children, className }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id} className="text-navy">
        {label}
      </Label>
      {children}
    </div>
  )
}

export default function EditServiceDialog({ service, onClose }) {
  const [values, setValues] = useState(() => toFormValues(service))
  const [note, setNote] = useState("")

  if (!service) return null

  const categoryOptions = SERVICE_CATEGORIES.some(
    (option) => option.value === service.category
  )
    ? SERVICE_CATEGORIES
    : [
        ...SERVICE_CATEGORIES,
        {
          value: service.category,
          label: serviceCategoryLabel(service.category),
        },
      ]

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setNote("")
  }

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent aria-label="Edit service" className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit Service</DialogTitle>
          <DialogDescription>
            Update the details of {service.title}.
          </DialogDescription>
        </DialogHeader>

        <div
          role="note"
          className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p className="text-xs leading-relaxed">
            <span className="font-semibold">Admin re-approval required.</span>{" "}
            Any change to a listed service is reviewed by an admin, and the
            service goes back to a Pending status until it is approved again.
          </p>
        </div>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            setNote(SAVE_NOTE)
          }}
          className="mt-5 flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field id="edit-title" label="Service Title" className="sm:col-span-2">
              <Input
                id="edit-title"
                name="title"
                type="text"
                value={values.title}
                onChange={(event) => updateField("title", event.target.value)}
                className={inputBaseClass}
              />
            </Field>

            <Field id="edit-category" label="Category">
              <div className="relative">
                <select
                  id="edit-category"
                  name="category"
                  value={values.category}
                  onChange={(event) => updateField("category", event.target.value)}
                  className={cn(
                    inputBaseClass,
                    "appearance-none py-2.5 pr-9"
                  )}
                >
                  {categoryOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ash" aria-hidden="true" />
              </div>
            </Field>

            <Field id="edit-basePrice" label="Base Price">
              <div className="relative">
                <span
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ash"
                  aria-hidden="true"
                >
                  $
                </span>
                <Input
                  id="edit-basePrice"
                  name="basePrice"
                  type="text"
                  inputMode="decimal"
                  value={values.basePrice}
                  onChange={(event) => updateField("basePrice", event.target.value)}
                  className={cn(inputBaseClass, "pl-7")}
                />
              </div>
            </Field>

            <Field id="edit-duration" label="Estimated Duration">
              <Input
                id="edit-duration"
                name="estimatedDuration"
                type="text"
                value={values.estimatedDuration}
                onChange={(event) =>
                  updateField("estimatedDuration", event.target.value)
                }
                className={inputBaseClass}
              />
            </Field>

            <Field id="edit-mode" label="Service Mode">
              <div className="relative">
                <select
                  id="edit-mode"
                  name="serviceMode"
                  value={values.serviceMode}
                  onChange={(event) =>
                    updateField("serviceMode", event.target.value)
                  }
                  className={cn(inputBaseClass, "appearance-none py-2.5 pr-9")}
                >
                  {SERVICE_MODES.map((mode) => (
                    <option key={mode.value} value={mode.value}>
                      {mode.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ash" aria-hidden="true" />
              </div>
            </Field>

            <Field id="edit-area" label="Service Area" className="sm:col-span-2">
              <Input
                id="edit-area"
                name="serviceArea"
                type="text"
                value={values.serviceArea}
                onChange={(event) => updateField("serviceArea", event.target.value)}
                className={inputBaseClass}
              />
            </Field>

            <Field id="edit-description" label="Description" className="sm:col-span-2">
              <textarea
                id="edit-description"
                name="description"
                rows={4}
                value={values.description}
                onChange={(event) => updateField("description", event.target.value)}
                className={cn(
                  inputBaseClass,
                  "min-h-24 resize-y py-2.5 leading-relaxed"
                )}
              />
            </Field>
          </div>

          {note ? (
            <div
              role="status"
              className="rounded-xl border border-teal/30 bg-teal/10 px-4 py-3 text-xs leading-relaxed text-teal-hover"
            >
              {note}
            </div>
          ) : null}

          <DialogFooter className="mt-1">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-teal text-white hover:bg-teal-hover"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
