"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { AlertTriangle, CheckCircle2, Clock, Lock, X } from "lucide-react"
import AddServiceForm from "@/components/dashboard/technician/AddServiceForm"
import AddServiceSkeleton from "@/components/dashboard/technician/AddServiceSkeleton"
import ApprovalStatusBadge from "@/components/dashboard/technician/ApprovalStatusBadge"
import { useAuth } from "@/hooks/useAuth"
import { apiFetch } from "@/lib/api"
import {
  createService,
  isAuthError,
  isForbiddenError,
  toErrorMessage,
} from "@/lib/my-services"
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

function SuccessBanner({ message, onDismiss }) {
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
        <p className="mt-0.5 text-xs">{message}</p>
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

function AccessPanel({ variant }) {
  const signedOut = variant === "signed-out"

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <header>
        <h2 className="text-2xl font-semibold text-navy">Add New Service</h2>
        <p className="mt-1.5 text-sm text-ash">
          Create a new listing so customers can book your repair services.
        </p>
      </header>

      <div className="rounded-xl border border-line bg-white px-6 py-14 text-center shadow-[0_1px_3px_rgba(36,59,83,0.06)]">
        <span
          className={
            signedOut
              ? "mx-auto flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger"
              : "mx-auto flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-700"
          }
        >
          {signedOut ? (
            <AlertTriangle className="size-6" aria-hidden="true" />
          ) : (
            <Lock className="size-6" aria-hidden="true" />
          )}
        </span>
        <h3 className="mt-4 text-base font-semibold text-navy">
          {signedOut
            ? "Please sign in to add a service"
            : "Technician account required"}
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ash">
          {signedOut
            ? "Your session has expired. Sign in again to create a new listing."
            : "Only technician accounts can create service listings. Switch to your technician profile to continue."}
        </p>
        <ButtonLink
          href={signedOut ? "/sign-in" : "/dashboard"}
          label={signedOut ? "Sign In" : "Back to Dashboard"}
        />
      </div>
    </div>
  )
}

function ButtonLink({ href, label }) {
  return (
    <Link
      href={href}
      className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-teal px-5 text-sm font-medium text-white transition-colors hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
    >
      {label}
    </Link>
  )
}

export default function AddServicePage() {
  const auth = useAuth()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState("idle")
  const [formError, setFormError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")
  const [imagePreview, setImagePreview] = useState(null)
  const [selectedImageFile, setSelectedImageFile] = useState(null)
  const [imageFileName, setImageFileName] = useState("")
  const [imageError, setImageError] = useState("")
  const [sessionExpired, setSessionExpired] = useState(false)
  const [forbidden, setForbidden] = useState(false)

  const fileInputRef = useRef(null)
  const imagePreviewRef = useRef(null)
  // Guards against a double submit before the button re-renders as disabled.
  const submittingRef = useRef(false)

  useEffect(() => {
    return () => {
      if (imagePreviewRef.current) {
        URL.revokeObjectURL(imagePreviewRef.current)
      }
    }
  }, [])

  function clearImage() {
    if (imagePreviewRef.current) {
      URL.revokeObjectURL(imagePreviewRef.current)
      imagePreviewRef.current = null
    }

    setImagePreview(null)
    setSelectedImageFile(null)
    setImageFileName("")
    setImageError("")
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
    setSuccessMessage("")
  }

  async function handleImageChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const error = validateServiceImage(file)
    if (error) {
      setImageError(error)
      event.target.value = ""
      return
    }

    if (imagePreviewRef.current) {
      URL.revokeObjectURL(imagePreviewRef.current)
    }

    const nextUrl = URL.createObjectURL(file)

    imagePreviewRef.current = nextUrl
    setImagePreview(nextUrl)
    setSelectedImageFile(file)
    setImageFileName(file.name)
    setImageError("")
    setStatus("idle")
    setFormError("")
    setSuccessMessage("")
  }

  function handleRemoveImage() {
    clearImage()
    setStatus("idle")
    setFormError("")
    setSuccessMessage("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submittingRef.current || status === "submitting") return

    const fieldErrors = validateAddServiceForm(form)
    setErrors(fieldErrors)

    const missingImage = !selectedImageFile
    setImageError(missingImage ? validateServiceImage(null) : "")

    if (Object.keys(fieldErrors).length > 0 || missingImage) {
      setStatus("error")
      setFormError("Please fix the highlighted fields and try again.")
      setSuccessMessage("")
      return
    }

    setFormError("")
    setSuccessMessage("")
    setStatus("submitting")
    submittingRef.current = true

    try {
      // Upload the selected image to ImgBB through the backend first, so the
      // service payload only ever carries the hosted URL — never base64 data.
      const uploadData = new FormData()
      uploadData.append("image", selectedImageFile)

      const uploadResult = await apiFetch("/api/uploads/image", {
        method: "POST",
        body: uploadData,
      })

      if (!uploadResult?.success || !uploadResult?.imageUrl) {
        throw new Error(
          uploadResult?.message || "Service image upload failed."
        )
      }

      await createService({
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        image: uploadResult.imageUrl,
        basePrice: form.basePrice.trim(),
        estimatedDuration: form.estimatedDuration.trim(),
        serviceMode: form.serviceMode,
        serviceArea: form.serviceArea.trim(),
      })

      setForm(EMPTY_FORM)
      setErrors({})
      clearImage()
      setStatus("success")
      setSuccessMessage(
        `${form.title.trim()} is now waiting for admin approval and stays hidden from customers until it is approved.`
      )
    } catch (error) {
      // An expired session or a non-technician account replaces the form
      // with the matching access panel instead of a generic failure.
      if (isAuthError(error)) {
        setSessionExpired(true)
        return
      }
      if (isForbiddenError(error)) {
        setForbidden(true)
        return
      }

      setStatus("error")
      setFormError(
        toErrorMessage(
          error,
          "We couldn't submit the service. Please try again."
        )
      )
    } finally {
      submittingRef.current = false
    }
  }

  function handleCancel() {
    setForm(EMPTY_FORM)
    setErrors({})
    clearImage()
    setStatus("idle")
    setFormError("")
    setSuccessMessage("")
  }

  if (auth.status === "loading") {
    return <AddServiceSkeleton />
  }

  if (sessionExpired || auth.status !== "authenticated") {
    return <AccessPanel variant="signed-out" />
  }

  if (forbidden || auth.user?.role !== "technician") {
    return <AccessPanel variant="forbidden" />
  }

  const technician = {
    name: auth.user.name,
    email: auth.user.email,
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
        <SuccessBanner
          message={successMessage}
          onDismiss={() => {
            setStatus("idle")
            setSuccessMessage("")
          }}
        />
      ) : null}

      <AddServiceForm
        technician={technician}
        form={form}
        errors={errors}
        submitting={status === "submitting"}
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
