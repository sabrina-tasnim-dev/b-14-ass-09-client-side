"use client"

import { ChevronDown, Home, ImageUp, Loader2, Lock, Store, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import ApprovalStatusBadge from "@/components/dashboard/technician/ApprovalStatusBadge"
import {
  DESCRIPTION_MAX_LENGTH,
  DESCRIPTION_MIN_LENGTH,
} from "@/lib/add-service-validation"
import { cn } from "cn"

const inputBaseClass =
  "h-10 rounded-lg border border-line bg-white px-3 text-sm text-navy transition-colors outline-none placeholder:text-ash focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40"

export const SERVICE_CATEGORIES = [
  { value: "smartphone", label: "Smartphone" },
  { value: "laptop-pc", label: "Laptop & PC" },
  { value: "ac", label: "AC" },
  { value: "refrigerator", label: "Refrigerator" },
  { value: "tv", label: "TV" },
  { value: "washing-machine", label: "Washing Machine" },
  { value: "electrical", label: "Electrical" },
]

export const SERVICE_MODES = [
  {
    value: "home-visit",
    label: "Home Visit",
    description: "You travel to the customer's location.",
    icon: Home,
  },
  {
    value: "shop-drop-off",
    label: "Shop Drop-off",
    description: "The customer drops the item at your shop.",
    icon: Store,
  },
]

function FieldShell({ id, label, error, hint, children, className }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id} className="text-navy">
        {label}
      </Label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-destructive"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-ash">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

function ReadOnlyInput({ id, value, label }) {
  return (
    <div className="relative">
      <Input
        id={id}
        name={id}
        value={value}
        readOnly
        aria-label={label}
        aria-describedby={`${id}-hint`}
        className={cn(
          inputBaseClass,
          "cursor-not-allowed bg-surface pr-9 text-ash"
        )}
      />
      <Lock
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ash"
        aria-hidden="true"
      />
    </div>
  )
}

function SectionHeading({ title, description }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-navy">{title}</h3>
      <p className="mt-0.5 text-xs text-ash">{description}</p>
    </div>
  )
}

export default function AddServiceForm({
  technician,
  form,
  errors,
  submitting = false,
  imagePreview,
  imageFileName,
  imageError,
  fileInputRef,
  onChange,
  onPickImage,
  onImageChange,
  onRemoveImage,
  onSubmit,
  onCancel,
}) {
  const descriptionLength = form.description.length
  const descriptionOverLimit = descriptionLength > DESCRIPTION_MAX_LENGTH

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-label="Add service form"
      aria-busy={submitting || undefined}
      className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-navy">
            Service Information
          </h2>
          <p className="mt-0.5 text-xs text-ash">
            These details appear on your listing once an admin approves it.
          </p>
        </div>
        <ApprovalStatusBadge approvalStatus="pending" />
      </div>

      <div className="px-5 py-5 sm:px-6">
        <SectionHeading
          title="Technician"
          description="Taken from your FixMate account and shown to customers."
        />
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <FieldShell
            id="technicianName"
            label="Technician Name"
            hint="Read-only — managed by your account."
          >
            <ReadOnlyInput
              id="technicianName"
              value={technician.name}
              label="Technician name (read-only)"
            />
          </FieldShell>
          <FieldShell
            id="technicianEmail"
            label="Technician Email"
            hint="Read-only — used for service notifications."
          >
            <ReadOnlyInput
              id="technicianEmail"
              value={technician.email}
              label="Technician email (read-only)"
            />
          </FieldShell>
        </div>
      </div>

      <div className="border-t border-line px-5 py-5 sm:px-6">
        <SectionHeading
          title="Service Details"
          description="Describe the repair service you want to offer."
        />
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <FieldShell
            id="title"
            label="Service Title"
            error={errors.title}
            className="md:col-span-2"
          >
            <Input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. Smartphone Screen Replacement"
              value={form.title}
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? "title-error" : undefined}
              onChange={(event) => onChange("title", event.target.value)}
              className={cn(
                inputBaseClass,
                errors.title &&
                  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
              )}
            />
          </FieldShell>

          <FieldShell
            id="category"
            label="Category"
            error={errors.category}
          >
            <div className="relative">
              <select
                id="category"
                name="category"
                value={form.category}
                aria-invalid={errors.category ? true : undefined}
                aria-describedby={errors.category ? "category-error" : undefined}
                onChange={(event) => onChange("category", event.target.value)}
                className={cn(
                  inputBaseClass,
                  "appearance-none py-2.5 pr-9",
                  !form.category && "text-ash",
                  errors.category &&
                    "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                )}
              >
                <option value="">Select a category</option>
                {SERVICE_CATEGORIES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ash"
                aria-hidden="true"
              />
            </div>
          </FieldShell>

          <FieldShell
            id="basePrice"
            label="Base Price"
            error={errors.basePrice}
            hint="Starting price in USD."
          >
            <div className="relative">
              <span
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ash"
                aria-hidden="true"
              >
                $
              </span>
              <Input
                id="basePrice"
                name="basePrice"
                type="text"
                inputMode="decimal"
                placeholder="e.g. 25"
                value={form.basePrice}
                aria-invalid={errors.basePrice ? true : undefined}
                aria-describedby={
                  errors.basePrice ? "basePrice-error" : "basePrice-hint"
                }
                onChange={(event) => onChange("basePrice", event.target.value)}
                className={cn(
                  inputBaseClass,
                  "pl-7",
                  errors.basePrice &&
                    "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                )}
              />
            </div>
          </FieldShell>

          <FieldShell
            id="description"
            label="Description"
            error={errors.description}
            className="md:col-span-2"
          >
            <textarea
              id="description"
              name="description"
              rows={5}
              placeholder="Explain what the service covers, the issues you fix and what customers should expect..."
              value={form.description}
              aria-invalid={errors.description ? true : undefined}
              aria-describedby={
                errors.description ? "description-error" : "description-count"
              }
              onChange={(event) => onChange("description", event.target.value)}
              className={cn(
                inputBaseClass,
                "min-h-32 resize-y py-2.5 leading-relaxed",
                errors.description &&
                  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
              )}
            />
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-ash">
                At least {DESCRIPTION_MIN_LENGTH} characters so customers know
                exactly what is included.
              </p>
              <p
                id="description-count"
                className={cn(
                  "text-xs tabular-nums",
                  descriptionOverLimit
                    ? "font-medium text-destructive"
                    : "text-ash"
                )}
              >
                {descriptionLength}/{DESCRIPTION_MAX_LENGTH}
              </p>
            </div>
          </FieldShell>

          <FieldShell
            id="estimatedDuration"
            label="Estimated Duration"
            error={errors.estimatedDuration}
            hint="Typical time to complete."
          >
            <Input
              id="estimatedDuration"
              name="estimatedDuration"
              type="text"
              placeholder="e.g. 1-2 hours"
              value={form.estimatedDuration}
              aria-invalid={errors.estimatedDuration ? true : undefined}
              aria-describedby={
                errors.estimatedDuration
                  ? "estimatedDuration-error"
                  : "estimatedDuration-hint"
              }
              onChange={(event) =>
                onChange("estimatedDuration", event.target.value)
              }
              className={cn(
                inputBaseClass,
                errors.estimatedDuration &&
                  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
              )}
            />
          </FieldShell>

          <FieldShell
            id="serviceArea"
            label="Service Area"
            error={errors.serviceArea}
            hint="Neighborhoods or districts you cover."
          >
            <Input
              id="serviceArea"
              name="serviceArea"
              type="text"
              placeholder="e.g. Downtown & Midtown"
              value={form.serviceArea}
              aria-invalid={errors.serviceArea ? true : undefined}
              aria-describedby={
                errors.serviceArea ? "serviceArea-error" : "serviceArea-hint"
              }
              onChange={(event) => onChange("serviceArea", event.target.value)}
              className={cn(
                inputBaseClass,
                errors.serviceArea &&
                  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
              )}
            />
          </FieldShell>

          <fieldset className="flex flex-col gap-1.5 md:col-span-2">
            <legend className="text-sm font-medium text-navy">
              Service Mode
            </legend>
            <div
              role="radiogroup"
              aria-label="Service mode"
              aria-describedby={errors.serviceMode ? "serviceMode-error" : undefined}
              className="mt-0.5 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {SERVICE_MODES.map((mode) => {
                const selected = form.serviceMode === mode.value
                const Icon = mode.icon
                return (
                  <label
                    key={mode.value}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors outline-none",
                      "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal/40",
                      selected
                        ? "border-teal bg-teal/5"
                        : "border-line bg-white hover:border-teal/50 hover:bg-surface",
                      errors.serviceMode &&
                        !selected &&
                        "border-destructive/40"
                    )}
                  >
                    <input
                      type="radio"
                      name="serviceMode"
                      value={mode.value}
                      checked={selected}
                      onChange={(event) =>
                        onChange("serviceMode", event.target.value)
                      }
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg",
                        selected ? "bg-teal text-white" : "bg-surface text-ash"
                      )}
                      aria-hidden="true"
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block text-sm font-medium",
                          selected ? "text-teal-hover" : "text-navy"
                        )}
                      >
                        {mode.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-ash">
                        {mode.description}
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>
            {errors.serviceMode ? (
              <p
                id="serviceMode-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.serviceMode}
              </p>
            ) : null}
          </fieldset>
        </div>
      </div>

      <div className="border-t border-line px-5 py-5 sm:px-6">
        <SectionHeading
          title="Service Image"
          description="A clear photo helps customers recognise your service."
        />
        <div className="mt-4">
          {imagePreview ? (
            <div className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center">
              <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-lg border border-line bg-white sm:w-56">
                <img
                  src={imagePreview}
                  alt="Service image preview"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2 top-2 rounded-full bg-teal px-2 py-0.5 text-[10px] font-semibold text-white">
                  Preview
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-navy">
                  {imageFileName}
                </p>
                <p className="mt-1 text-xs text-ash">
                  JPG, PNG or WebP, up to 2MB.
                </p>
                <p className="mt-2 text-xs font-medium text-teal-hover">
                  Preview ready — submit the service to continue.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onPickImage}
                    className="h-9 border-line bg-white px-4 text-navy hover:border-teal hover:text-teal"
                  >
                    <ImageUp aria-hidden="true" />
                    Replace Image
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={onRemoveImage}
                    className="h-9 px-4 text-ash hover:text-danger"
                  >
                    <X aria-hidden="true" />
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-line bg-surface px-6 py-8 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-teal/10 text-teal-hover">
                <ImageUp className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-medium text-navy">
                Add a photo for your service
              </p>
              <p className="mx-auto mt-1 max-w-sm text-xs text-ash">
                Show customers what the service covers — JPG, PNG or WebP, up
                to 2MB.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={onPickImage}
                className="mt-4 h-10 border-line bg-white px-5 text-navy hover:border-teal hover:text-teal"
              >
                <ImageUp aria-hidden="true" />
                Choose Image
              </Button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            aria-label="Choose a service image"
            onChange={onImageChange}
          />

          {imageError ? (
            <p
              role="alert"
              className="mt-2 text-xs font-medium text-destructive"
            >
              {imageError}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-line px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={submitting}
          className="h-10 w-full border-line bg-white px-5 text-navy hover:bg-surface sm:w-auto"
        >
          <X aria-hidden="true" />
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={submitting}
          aria-busy={submitting || undefined}
          className="h-10 w-full bg-teal px-5 text-white hover:bg-teal-hover sm:w-auto"
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Submitting...
            </>
          ) : (
            "Submit Service"
          )}
        </Button>
      </div>
    </form>
  )
}
