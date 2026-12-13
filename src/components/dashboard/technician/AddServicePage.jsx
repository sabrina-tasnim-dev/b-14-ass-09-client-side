"use client"

import { useEffect, useRef, useState } from "react"
import { AlertTriangle, CheckCircle2, Clock, X } from "lucide-react"
import AddServiceForm from "@/components/dashboard/technician/AddServiceForm"
import ApprovalStatusBadge from "@/components/dashboard/technician/ApprovalStatusBadge"
import {
  validateAddServiceForm,
  validateServiceImage,
} from "@/lib/add-service-validation"

const EMPTY_FORM = {
  title: "",
  category: "",
  description: "",
  basePrice: "",
  estimatedDuration: "",
  serviceMode: "",
  serviceArea: "",
}

function ApprovalNotice() {
  return (
    <div className="flex flex-wrap items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-amber-800">
      <Clock className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">
          New services require Admin approval
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-amber-700">
          After you submit, a FixMate admin reviews your listing. Every new
          service starts with a Pending status and only becomes visible to
          customers once it is approved.
        </p>
      </div>
      <ApprovalStatusBadge approvalStatus="pending" />
    </div>
  )
}

function ErrorBanner({ message, onDismiss }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-destructive"
    >
      <AlertTriangle
        className="mt-0.5 size-5 shrink-0"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">We couldn&apos;t submit the service</p>
        <p className="mt-0.5 text-xs">{message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss error message"
        className="flex size-7 shrink-0 items-center justify-center rounded-md transition-colors outline-none hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-destructive/40"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}

function SuccessBanner({ onDismiss }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-xl border border-teal/30 bg-teal/10 px-4 py-3.5 text-teal-hover"
    >
      <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">
          Service submitted for admin approval.
        </p>
        <p className="mt-0.5 text-xs">
          It will stay Pending and hidden from customers until an admin
          approves it. This is a UI preview — no data has been saved yet.
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss success message"
        className="flex size-7 shrink-0 items-center justify-center rounded-md transition-colors outline-none hover:bg-teal/20 focus-visible:ring-2 focus-visible:ring-teal/40"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}

export default function AddServicePage({ technician }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState("idle")
  const [formError, setFormError] = useState("")
  const [imagePreview, setImagePreview] = useState(null)
  const [imageFileName, setImageFileName] = useState("")
  const [imageError, setImageError] = useState("")

  const fileInputRef = useRef(null)
  const imagePreviewRef = useRef(null)

  useEffect(() => {
    imagePreviewRef.current = imagePreview
  }, [imagePreview])

  useEffect(() => {
    return () => {
      if (imagePreviewRef.current) {
        URL.revokeObjectURL(imagePreviewRef.current)
      }
    }
  }, [])

  function clearImagePreview() {
    if (imagePreviewRef.current) {
      URL.revokeObjectURL(imagePreviewRef.current)
      imagePreviewRef.current = null
    }
    setImagePreview(null)
    setImageFileName("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
    setStatus("idle")
    setFormError("")
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const error = validateServiceImage(file)
    if (error) {
      setImageError(error)
      event.target.value = ""
      return
    }

    const nextUrl = URL.createObjectURL(file)
    setImagePreview((current) => {
      if (current) URL.revokeObjectURL(current)
      return nextUrl
    })
    imagePreviewRef.current = nextUrl
    setImageFileName(file.name)
    setImageError("")
    setStatus("idle")
    setFormError("")
  }

  function handleRemoveImage() {
    clearImagePreview()
    setImageError("")
    setStatus("idle")
    setFormError("")
  }

  function handleSubmit(event) {
    event.preventDefault()

    const fieldErrors = validateAddServiceForm(form)
    setErrors(fieldErrors)

    const missingImage = !imagePreviewRef.current
    setImageError(missingImage ? validateServiceImage(null) : "")

    if (Object.keys(fieldErrors).length > 0 || missingImage) {
      setStatus("error")
      setFormError("Please fix the highlighted fields and try again.")
      return
    }

    setFormError("")
    setStatus("success")
  }

  function handleCancel() {
    setForm(EMPTY_FORM)
    setErrors({})
    clearImagePreview()
    setImageError("")
    setStatus("idle")
    setFormError("")
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <header>
        <h2 className="text-2xl font-semibold text-navy">Add New Service</h2>
        <p className="mt-1.5 text-sm text-ash">
          Create a new listing so customers can book your repair services.
        </p>
      </header>

      <ApprovalNotice />

      {status === "error" && formError ? (
        <ErrorBanner
          message={formError}
          onDismiss={() => {
            setStatus("idle")
            setFormError("")
          }}
        />
      ) : null}

      {status === "success" ? (
        <SuccessBanner onDismiss={() => setStatus("idle")} />
      ) : null}

      <AddServiceForm
        technician={technician}
        form={form}
        errors={errors}
        imagePreview={imagePreview}
        imageFileName={imageFileName}
        imageError={imageError}
        fileInputRef={fileInputRef}
        onChange={updateField}
        onPickImage={() => fileInputRef.current?.click()}
        onImageChange={handleImageChange}
        onRemoveImage={handleRemoveImage}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </div>
  )
}
