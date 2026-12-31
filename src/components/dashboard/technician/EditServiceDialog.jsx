"use client"

import { useState } from "react"
import { AlertTriangle, ChevronDown, Loader2 } from "lucide-react"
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
import { validateAddServiceForm } from "@/lib/add-service-validation"
import { cn } from "cn"

const inputBaseClass =
  "h-10 rounded-lg border border-line bg-white px-3 text-sm text-navy transition-colors outline-none placeholder:text-ash focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40"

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
    basePrice: String(service.basePrice ?? ""),
    estimatedDuration: String(service.estimatedDuration ?? ""),
    serviceMode: service.serviceMode,
    serviceArea: service.serviceArea ?? "",
    description: service.description ?? "",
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

export default function EditServiceDialog({
  service,
  isSubmitting = false,
  error = "",
  onSave,
  onClose,
}) {
  const [values, setValues] = useState(() => toFormValues(service))
  const [errors, setErrors] = useState({})

  if (!service) return null

  const hasCanonicalCategory = SERVICE_CATEGORIES.some(
    (option) => option.value === values.category
  )

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const fieldErrors = validateAddServiceForm(values)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) return

    onSave({
      title: values.title.trim(),
      category: values.category,
      description: values.description.trim(),
      basePrice: values.basePrice.trim(),
      estimatedDuration: values.estimatedDuration.trim(),
      serviceMode: values.serviceMode,
      serviceArea: values.serviceArea.trim(),
    })
  }

  return (
    <Dialog
      open
      onOpenChange={(open) =>
        !open && !isSubmitting ? onClose() : undefined
      }
    >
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

        <form noValidate onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field id="edit-title" label="Service Title" className="sm:col-span-2">
              <Input
                id="edit-title"
                name="title"
                type="text"
                value={values.title}
                disabled={isSubmitting}
                aria-invalid={errors.title ? true : undefined}
                onChange={(event) => updateField("title", event.target.value)}
                className={cn(
                  inputBaseClass,
                  errors.title &&
                    "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                )}
              />
              {errors.title ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.title}
                </p>
              ) : null}
            </Field>

            <Field id="edit-category" label="Category">
              <div className="relative">
                <select
                  id="edit-category"
                  name="category"
                  value={values.category}
                  disabled={isSubmitting}
                  aria-invalid={errors.category ? true : undefined}
                  onChange={(event) => updateField("category", event.target.value)}
                  className={cn(
                    inputBaseClass,
                    "appearance-none py-2.5 pr-9",
                    errors.category &&
                      "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                  )}
                >
                  {!hasCanonicalCategory && values.category ? (
                    <option value={values.category} disabled>
                      {serviceCategoryLabel(values.category)} (select a valid category)
                    </option>
                  ) : null}
                  {SERVICE_CATEGORIES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ash" aria-hidden="true" />
              </div>
              {errors.category ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.category}
                </p>
              ) : null}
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
                  disabled={isSubmitting}
                  aria-invalid={errors.basePrice ? true : undefined}
                  onChange={(event) => updateField("basePrice", event.target.value)}
                  className={cn(
                    inputBaseClass,
                    "pl-7",
                    errors.basePrice &&
                      "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                  )}
                />
              </div>
              {errors.basePrice ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.basePrice}
                </p>
              ) : null}
            </Field>

            <Field id="edit-duration" label="Estimated Duration">
              <Input
                id="edit-duration"
                name="estimatedDuration"
                type="text"
                value={values.estimatedDuration}
                disabled={isSubmitting}
                aria-invalid={errors.estimatedDuration ? true : undefined}
                onChange={(event) =>
                  updateField("estimatedDuration", event.target.value)
                }
                className={cn(
                  inputBaseClass,
                  errors.estimatedDuration &&
                    "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                )}
              />
              {errors.estimatedDuration ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.estimatedDuration}
                </p>
              ) : null}
            </Field>

            <Field id="edit-mode" label="Service Mode">
              <div className="relative">
                <select
                  id="edit-mode"
                  name="serviceMode"
                  value={values.serviceMode}
                  disabled={isSubmitting}
                  aria-invalid={errors.serviceMode ? true : undefined}
                  onChange={(event) =>
                    updateField("serviceMode", event.target.value)
                  }
                  className={cn(
                    inputBaseClass,
                    "appearance-none py-2.5 pr-9",
                    errors.serviceMode &&
                      "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                  )}
                >
                  {SERVICE_MODES.map((mode) => (
                    <option key={mode.value} value={mode.value}>
                      {mode.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ash" aria-hidden="true" />
              </div>
              {errors.serviceMode ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.serviceMode}
                </p>
              ) : null}
            </Field>

            <Field id="edit-area" label="Service Area" className="sm:col-span-2">
              <Input
                id="edit-area"
                name="serviceArea"
                type="text"
                value={values.serviceArea}
                disabled={isSubmitting}
                aria-invalid={errors.serviceArea ? true : undefined}
                onChange={(event) => updateField("serviceArea", event.target.value)}
                className={cn(
                  inputBaseClass,
                  errors.serviceArea &&
                    "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                )}
              />
              {errors.serviceArea ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.serviceArea}
                </p>
              ) : null}
            </Field>

            <Field id="edit-description" label="Description" className="sm:col-span-2">
              <textarea
                id="edit-description"
                name="description"
                rows={4}
                value={values.description}
                disabled={isSubmitting}
                aria-invalid={errors.description ? true : undefined}
                onChange={(event) => updateField("description", event.target.value)}
                className={cn(
                  inputBaseClass,
                  "min-h-24 resize-y py-2.5 leading-relaxed",
                  errors.description &&
                    "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                )}
              />
              {errors.description ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.description}
                </p>
              ) : null}
            </Field>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg bg-danger/10 px-3 py-2 text-xs leading-relaxed text-danger"
            >
              {error}
            </p>
          ) : null}

          <DialogFooter className="mt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting || undefined}
              className="bg-teal text-white hover:bg-teal-hover"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
