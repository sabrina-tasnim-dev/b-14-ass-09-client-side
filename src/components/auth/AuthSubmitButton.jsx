"use client"

import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AuthSubmitButton({
  loading,
  loadingText = "Please wait...",
  children,
  ...props
}) {
  return (
    <Button
      type="submit"
      disabled={loading}
      aria-busy={loading || undefined}
      className="h-10 w-full bg-teal text-sm text-white hover:bg-teal-hover"
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {loadingText}
        </>
      ) : (
        children
      )}
    </Button>
  )
}
