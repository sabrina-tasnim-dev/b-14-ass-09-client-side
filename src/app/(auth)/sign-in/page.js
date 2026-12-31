
"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import AuthLayout from "@/components/auth/AuthLayout"
import AuthHeader from "@/components/auth/AuthHeader"
import AuthInput from "@/components/auth/AuthInput"
import AuthSubmitButton from "@/components/auth/AuthSubmitButton"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { signIn } from "@/lib/auth-client"
import { validateSignIn } from "@/lib/auth-validation"

export default function SignInPage() {
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  function clearFieldError(field) {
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

    const fieldErrors = validateSignIn({ email, password })
    setErrors(fieldErrors)

    if (Object.keys(fieldErrors).length > 0) return

    setSubmitting(true)

    try {
      const result = await signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      })

      if (result?.error) {
        throw new Error(result.error.message || "Unable to sign in.")
      }

      const role = result?.data?.user?.role

      const dashboardRoutes = {
        admin: "/dashboard/admin",
        technician: "/dashboard/technician",
        customer: "/dashboard/customer",
      }

      const destination = dashboardRoutes[role]

      if (!destination) {
        throw new Error("Unable to determine your account role.")
      }

      router.replace(destination)
      router.refresh()
    } catch (error) {
      setFormError(
        error.message ?? "Unable to sign in. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <AuthHeader
        title="Welcome Back"
        description="Sign in to continue with FixMate."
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
          label="Email Address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            clearFieldError("email")
          }}
          error={errors.email}
          disabled={submitting}
        />

        <AuthInput
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value)
            clearFieldError("password")
          }}
          error={errors.password}
          disabled={submitting}
        />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox
              id="remember-me"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(Boolean(checked))}
              disabled={submitting}
            />
            <Label
              htmlFor="remember-me"
              className="cursor-pointer text-sm font-normal text-ash"
            >
              Remember me
            </Label>
          </div>
        </div>

        <AuthSubmitButton
          loading={submitting}
          loadingText="Signing in..."
          className="mt-1"
        >
          Sign In
        </AuthSubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-ash">
        Don&apos;t have an account?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-teal underline-offset-4 transition-colors hover:text-teal-hover hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-teal/50 outline-none"
        >
          Sign Up
        </Link>
      </p>
    </AuthLayout>
  )
}
