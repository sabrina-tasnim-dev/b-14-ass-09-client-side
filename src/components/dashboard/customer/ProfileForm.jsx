"use client"

import { Loader2, Lock, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { BIO_MAX_LENGTH } from "@/lib/profile-validation"
import { cn } from "cn"

const inputBaseClass =
  "h-10 rounded-lg border border-line bg-white px-3 text-sm text-navy transition-colors outline-none placeholder:text-ash focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40"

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

export default function ProfileForm({
  profile,
  form,
  errors,
  isSaving,
  onChange,
  onSubmit,
  onCancel,
}) {
  const bioLength = form.bio.length
  const bioOverLimit = bioLength > BIO_MAX_LENGTH

  return (
    <section
      className="min-w-0 rounded-xl border border-line bg-white p-6 shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Personal information"
    >
      <div>
        <h2 className="text-base font-semibold text-navy">
          Personal Information
        </h2>
        <p className="mt-0.5 text-xs text-ash">
          Keep your details accurate so technicians can reach you.
        </p>
      </div>

      <form
        noValidate
        onSubmit={onSubmit}
        className="mt-6 flex flex-col gap-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FieldShell id="name" label="Full Name" error={errors.name}>
            <Input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={form.name}
              disabled={isSaving}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "name-error" : undefined}
              onChange={(event) => onChange("name", event.target.value)}
              className={cn(
                inputBaseClass,
                errors.name &&
                  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
              )}
            />
          </FieldShell>

          <FieldShell id="phone" label="Phone Number" error={errors.phone}>
            <Input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+1 (555) 123-4567"
              value={form.phone}
              disabled={isSaving}
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone ? "phone-error" : undefined}
              onChange={(event) => onChange("phone", event.target.value)}
              className={cn(
                inputBaseClass,
                errors.phone &&
                  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
              )}
            />
          </FieldShell>

          <FieldShell
            id="email"
            label="Email Address"
            hint="Email is tied to your account and cannot be changed."
          >
            <ReadOnlyInput
              id="email"
              value={profile.email}
              label="Email address (read-only)"
            />
          </FieldShell>

          <FieldShell
            id="role"
            label="Role"
            hint="Your role is assigned when the account is created."
          >
            <ReadOnlyInput
              id="role"
              value={
                profile.role.charAt(0).toUpperCase() + profile.role.slice(1)
              }
              label="Account role (read-only)"
            />
          </FieldShell>

          <FieldShell
            id="area"
            label="Area"
            error={errors.area}
            hint="Neighborhood or district where you need repairs."
            className="md:col-span-2"
          >
            <Input
              id="area"
              name="area"
              type="text"
              autoComplete="address-level2"
              placeholder="e.g. North District, Maple Heights"
              value={form.area}
              disabled={isSaving}
              aria-invalid={errors.area ? true : undefined}
              aria-describedby={errors.area ? "area-error" : undefined}
              onChange={(event) => onChange("area", event.target.value)}
              className={cn(
                inputBaseClass,
                errors.area &&
                  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
              )}
            />
          </FieldShell>

          <FieldShell
            id="bio"
            label="Bio"
            error={errors.bio}
            className="md:col-span-2"
          >
            <textarea
              id="bio"
              name="bio"
              rows={4}
              placeholder="Tell technicians a little about yourself and your home..."
              value={form.bio}
              disabled={isSaving}
              aria-invalid={errors.bio ? true : undefined}
              aria-describedby={errors.bio ? "bio-error" : "bio-count"}
              onChange={(event) => onChange("bio", event.target.value)}
              className={cn(
                inputBaseClass,
                "min-h-28 resize-y py-2.5 leading-relaxed",
                errors.bio &&
                  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
              )}
            />
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-ash">
                Optional, but a short intro helps technicians prepare.
              </p>
              <p
                id="bio-count"
                className={cn(
                  "text-xs tabular-nums",
                  bioOverLimit ? "font-medium text-destructive" : "text-ash"
                )}
              >
                {bioLength}/{BIO_MAX_LENGTH}
              </p>
            </div>
          </FieldShell>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSaving}
            className="h-10 w-full border-line bg-white px-5 text-navy hover:bg-surface sm:w-auto"
          >
            <X aria-hidden="true" />
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSaving}
            aria-busy={isSaving || undefined}
            className="h-10 w-full bg-teal px-5 text-white hover:bg-teal-hover sm:w-auto"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : (
              "Update Profile"
            )}
          </Button>
        </div>
      </form>
    </section>
  )
}
