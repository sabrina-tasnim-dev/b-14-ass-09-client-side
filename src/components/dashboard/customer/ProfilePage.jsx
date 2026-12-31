"use client"

import { useEffect, useRef, useState } from "react"
import { AlertTriangle, CheckCircle2, X } from "lucide-react"
import ProfilePhotoCard from "@/components/dashboard/customer/ProfilePhotoCard"
import ProfileForm from "@/components/dashboard/customer/ProfileForm"
import { validateProfileForm } from "@/lib/profile-validation"
import { apiFetch } from "@/lib/api"
import { authClient } from "@/lib/auth-client"

const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const ACCEPTED_PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"]

function toFormValues(profile) {
  return {
    name: profile.name ?? "",
    phone: profile.phone ?? "",
    area: profile.area ?? "",
    bio: profile.bio ?? "",
  }
}

function FieldErrorBanner({ message, onDismiss }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-destructive"
    >
      <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">
          We couldn&apos;t update your profile
        </p>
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
          Profile updated successfully.
        </p>
        <p className="mt-0.5 text-xs">
          Your changes have been saved to your FixMate profile.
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

export default function ProfilePage({ profile }) {
  const [savedProfile, setSavedProfile] = useState(profile)
  const [form, setForm] = useState(() => toFormValues(profile))
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState("idle")
  const [formError, setFormError] = useState("")
  const [photoPreview, setPhotoPreview] = useState(null)
  const [photoError, setPhotoError] = useState("")
  const [selectedFile, setSelectedFile] = useState(null)

  const fileInputRef = useRef(null)
  const photoPreviewRef = useRef(null)

  useEffect(() => {
    return () => {
      if (photoPreviewRef.current) {
        URL.revokeObjectURL(photoPreviewRef.current)
      }
    }
  }, [])

  const isSaving = status === "saving"

  function clearPhotoPreview() {
    if (photoPreviewRef.current) {
      URL.revokeObjectURL(photoPreviewRef.current)
      photoPreviewRef.current = null
    }

    setPhotoPreview(null)
    setSelectedFile(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))

    setErrors((current) => {
      if (!current[field]) return current

      const next = { ...current }
      delete next[field]
      return next
    })

    if (!isSaving) {
      setStatus("idle")
      setFormError("")
    }
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
      setPhotoError("Please choose a JPG, PNG or WebP image.")
      event.target.value = ""
      return
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("Image must be 5MB or smaller.")
      event.target.value = ""
      return
    }

    if (photoPreviewRef.current) {
      URL.revokeObjectURL(photoPreviewRef.current)
    }

    const nextUrl = URL.createObjectURL(file)

    photoPreviewRef.current = nextUrl
    setPhotoPreview(nextUrl)
    setSelectedFile(file)
    setPhotoError("")
    setStatus("idle")
    setFormError("")
  }

  function handleRemovePhoto() {
    clearPhotoPreview()
    setPhotoError("")
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSaving) return

    const fieldErrors = validateProfileForm(form)
    setErrors(fieldErrors)

    if (Object.keys(fieldErrors).length > 0) {
      setStatus("error")
      setFormError("Please fix the highlighted fields and try again.")
      return
    }

    setFormError("")
    setStatus("saving")

    try {
      let imageUrl = savedProfile.image ?? null

      // Upload the selected image to ImgBB through the backend.
      if (selectedFile) {
        const uploadData = new FormData()
        uploadData.append("image", selectedFile)

        const uploadResult = await apiFetch("/api/uploads/image", {
          method: "POST",
          body: uploadData,
        })

        if (!uploadResult?.success || !uploadResult?.imageUrl) {
          throw new Error(
            uploadResult?.message || "Profile photo upload failed."
          )
        }

        imageUrl = uploadResult.imageUrl
      }

      const updateData = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        area: form.area.trim(),
        bio: form.bio.trim(),
      }

      if (selectedFile) {
        updateData.image = imageUrl
      }

      // Save profile fields in Better Auth / MongoDB.
      const result = await authClient.updateUser(updateData)

      if (result?.error) {
        throw new Error(
          result.error.message || "Could not save your profile."
        )
      }

      const updatedProfile = {
        ...savedProfile,
        ...updateData,
        image: imageUrl,
      }

      setSavedProfile(updatedProfile)
      setForm(toFormValues(updatedProfile))

      clearPhotoPreview()

      // Refresh Navbar and dashboard user data.
      window.dispatchEvent(new Event("fixmate:profile-updated"))

      setStatus("success")
    } catch (error) {
      setStatus("error")
      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating your profile."
      )
    }
  }

  function handleCancel() {
    setForm(toFormValues(savedProfile))
    setErrors({})
    setFormError("")
    setStatus("idle")
    clearPhotoPreview()
    setPhotoError("")
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <header>
        <h2 className="text-2xl font-semibold text-navy">My Profile</h2>
        <p className="mt-1.5 text-sm text-ash">
          Manage your personal information and profile details.
        </p>
      </header>

      {status === "error" && formError ? (
        <FieldErrorBanner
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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <ProfilePhotoCard
          profile={savedProfile}
          previewUrl={photoPreview}
          error={photoError}
          disabled={isSaving}
          fileInputRef={fileInputRef}
          onPickPhoto={() => fileInputRef.current?.click()}
          onPhotoChange={handlePhotoChange}
          onRemovePhoto={handleRemovePhoto}
        />

        <ProfileForm
          profile={savedProfile}
          form={form}
          errors={errors}
          isSaving={isSaving}
          onChange={updateField}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </div>
  )
}