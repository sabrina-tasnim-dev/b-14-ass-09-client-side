"use client"

import { Camera, ImageUp, Lock, X } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/customer-dashboard"

function getInitials(name) {
  return (name || "User")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export default function ProfilePhotoCard({
  profile,
  previewUrl,
  error,
  disabled,
  fileInputRef,
  onPickPhoto,
  onPhotoChange,
  onRemovePhoto,
}) {
  const displayName = previewUrl ? "New photo selected" : profile.name

  return (
    <section
      className="rounded-xl border border-line bg-white p-6 shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Profile photo"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-navy">Profile Photo</h2>
          <p className="mt-0.5 text-xs text-ash">
            Update how you appear across FixMate.
          </p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal-hover">
          <Camera className="size-4" aria-hidden="true" />
        </span>
      </div>

      <div className="mt-6 flex flex-col items-center text-center">
        <div className="relative">
          <Avatar className="size-28 ring-4 ring-teal-light">
            {previewUrl || profile.image ? (
              <AvatarImage
                src={previewUrl ?? profile.image}
                alt={`Profile photo of ${profile.name}`}
              />
            ) : null}
            <AvatarFallback className="bg-teal/15 text-2xl font-semibold text-teal-hover">
              {getInitials(profile.name)}
            </AvatarFallback>
          </Avatar>
          {previewUrl ? (
            <span className="absolute -right-1 -bottom-1 rounded-full bg-orange px-2 py-0.5 text-[10px] font-semibold text-white ring-2 ring-white">
              New
            </span>
          ) : null}
        </div>

        <p className="mt-4 max-w-full truncate text-sm font-semibold text-navy">
          {displayName}
        </p>
        <p className="mt-0.5 max-w-full truncate text-xs text-ash">
          {profile.email}
        </p>
        <span className="mt-3 rounded-full bg-teal-light px-2.5 py-1 text-xs font-medium text-teal-hover capitalize">
          {profile.role}
        </span>
        <p className="mt-2 text-xs text-ash">
          Member since {formatDate(profile.joinedAt ?? profile.createdAt)}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onPickPhoto}
          disabled={disabled}
          className="h-10 w-full border-line bg-white text-navy hover:border-teal hover:text-teal"
        >
          <ImageUp aria-hidden="true" />
          Change Photo
        </Button>
        {previewUrl ? (
          <Button
            type="button"
            variant="ghost"
            onClick={onRemovePhoto}
            disabled={disabled}
            className="h-10 w-full text-ash hover:text-danger"
          >
            <X aria-hidden="true" />
            Remove Preview
          </Button>
        ) : null}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        aria-label="Choose a new profile photo"
        disabled={disabled}
        onChange={onPhotoChange}
      />

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-4 rounded-lg border border-line bg-surface px-3.5 py-3">
        <div className="flex items-start gap-2">
          <Lock
            className="mt-0.5 size-3.5 shrink-0 text-ash"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-ash">
          JPG, PNG or WebP, up to 5MB. Your photo will be securely uploaded through ImgBB.
          </p>
        </div>
        {previewUrl ? (
          <p className="mt-2 text-xs font-medium text-teal-hover">
            Preview ready — select Update Profile to apply the change.
          </p>
        ) : null}
      </div>
    </section>
  )
}
