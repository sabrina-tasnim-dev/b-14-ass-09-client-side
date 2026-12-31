"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import AuthLayout from "@/components/auth/AuthLayout"
import AuthHeader from "@/components/auth/AuthHeader"
import AuthInput from "@/components/auth/AuthInput"
import AuthSubmitButton from "@/components/auth/AuthSubmitButton"
import RoleSelector from "@/components/auth/RoleSelector"
import { authClient, signIn, signUp } from "@/lib/auth-client"
import { validateSignUp } from "@/lib/auth-validation"

const dashboardRoutes = {
  customer: "/dashboard/customer",
  technician: "/dashboard/technician",
}

async function confirmSession(email, password) {
  try {
    const session = await authClient.getSession()
    if (session?.data?.user) return session.data.user
  } catch {
    // fall through and establish the session explicitly below
  }

  const result = await signIn.email({ email, password })

  if (result?.error || !result?.data?.user) {
    throw new Error(
      result?.error?.message ||
        "Your account was created but the session could not be established. Please sign in."
    )
  }

  return result.data.user
}

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  role: "customer",
}

export default function SignUpPage() {
  const router = useRouter()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setFormError("")
    const fieldErrors = validateSignUp(form)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: form.role,
      })

      if (result?.error) {
        throw new Error(
          result.error.message || "Unable to create account. Please try again."
        )
      }

      const sessionUser = await confirmSession(
        form.email.trim(),
        form.password
      )

      const role = result?.data?.user?.role ?? sessionUser?.role
      const destination = dashboardRoutes[role]

      if (!destination) {
        throw new Error(
          role === "admin"
            ? "Admin accounts cannot be self-registered."
            : "Unable to determine your account role."
        )
      }

      router.replace(destination)
      router.refresh()
    } catch (error) {
      setFormError(error.message ?? "Unable to create account. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <AuthHeader
        title="Create Your FixMate Account"
        description="Register as a Customer to book repairs, or as a Technician to offer your services."
      />

      {formError ? (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <AuthInput
          label="Full Name"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="John Doe"
          value={form.name}
          onChange={(event) => updateField("name", event.target.value)}
          error={errors.name}
          disabled={submitting}
        />

        <AuthInput
          label="Email Address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(event) => updateField("email", event.target.value)}
          error={errors.email}
          disabled={submitting}
        />

        <AuthInput
          label="Phone Number"
          type="tel"
          name="phone"
          autoComplete="tel"
          placeholder="+1 (555) 123-4567"
          value={form.phone}
          onChange={(event) => updateField("phone", event.target.value)}
          error={errors.phone}
          disabled={submitting}
        />

        <AuthInput
          label="Password"
          type="password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={(event) => updateField("password", event.target.value)}
          error={errors.password}
          disabled={submitting}
        />

        <AuthInput
          label="Confirm Password"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={(event) =>
            updateField("confirmPassword", event.target.value)
          }
          error={errors.confirmPassword}
          disabled={submitting}
        />

        <RoleSelector
          value={form.role}
          onChange={(role) => updateField("role", role)}
          error={errors.role}
        />

        <AuthSubmitButton
          loading={submitting}
          loadingText="Creating account..."
          className="mt-1"
        >
          Create Account
        </AuthSubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-ash">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-teal underline-offset-4 transition-colors hover:text-teal-hover hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-teal/50 outline-none"
        >
          Sign In
        </Link>
      </p>
    </AuthLayout>
  )
}
